
import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";
import { z } from "zod";

const expenseSchema = z.object({
    name: z.string().trim().min(1).max(200),
    amount: z.number().positive().max(9999999999),
    category: z.string().min(1).max(100),
});

const updateSchema = expenseSchema.partial().extend({
    id: z.number().int().positive(),
    status: z.enum(["Pending", "Approved", "Rejected"]).optional(),
});

function fail(message: string, status = 500) {
    return NextResponse.json({ error: message }, { status });
}

// Get all expenses
export async function GET() {
    const { data, error } = await getSupabase()
        .from("expenses")
        .select("*")
        .order("id", { ascending: false });

    if (error) {
        console.error("Supabase error:", error);
        return fail("Unable to load expenses");
    }

    return NextResponse.json(data, {
        headers: { "Cache-Control": "no-store" },
    });
}

// Create an expense
export async function POST(request: Request) {
    const parsed = expenseSchema.safeParse(
        await request.json().catch(() => null)
    );

    if (!parsed.success) {
        return fail("Invalid expense details", 400);
    }

    const { data, error } = await getSupabase()
        .from("expenses")
        .insert({
            ...parsed.data,
            status: "Pending",
            source: "Manual",
        })
        .select()
        .single();

    if (error) return fail("Unable to create expense");

    return NextResponse.json(data, { status: 201 });
}

// Update an expense
export async function PUT(request: Request) {
    const parsed = updateSchema.safeParse(
        await request.json().catch(() => null)
    );

    if (!parsed.success) {
        return fail("Invalid update details", 400);
    }

    const { id, ...updates } = parsed.data;

    const { data, error } = await getSupabase()
        .from("expenses")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

    if (error) return fail("Unable to update expense");

    return NextResponse.json(data);
}

// Delete an expense
export async function DELETE(request: Request) {
    const id = Number(
        new URL(request.url).searchParams.get("id")
    );

    if (!Number.isSafeInteger(id) || id <= 0) {
        return fail("Invalid expense ID", 400);
    }

    const { error } = await getSupabase()
        .from("expenses")
        .delete()
        .eq("id", id);

    if (error) return fail("Unable to delete expense");

    return NextResponse.json({ success: true });
}
