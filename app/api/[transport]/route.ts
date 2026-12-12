
import { createMcpHandler } from "mcp-handler";
import { z } from "zod";
import { getSupabase } from "@/lib/supabase";

const handler = createMcpHandler(
    (server) => {
        server.tool(
            "create_expense",
            "Create a business expense in SpendPilot",
            {
                name: z.string().min(1).max(200),
                amount: z.number().positive().max(9999999999),
                category: z.enum([
                    "Software",
                    "Office",
                    "Travel",
                    "Food",
                    "Marketing",
                    "Other"
                ])
            },
            async ({ name, amount, category }) => {
                const { data, error } = await getSupabase()
                    .from("expenses")
                    .insert({
                        name,
                        amount,
                        category,
                        status: "Pending",
                        source: "Claude"
                    })
                    .select()
                    .single();

                return {
                    isError: Boolean(error),
                    content: [
                        {
                            type: "text" as const,
                            text: error
                                ? "Unable to create expense."
                                : JSON.stringify({
                                    success: true,
                                    message: "Expense created successfully",
                                    expense: data
                                })
                        }
                    ]
                };
            }
        );

        server.tool(
            "list_expenses",
            "List all business expenses",
            {},
            async () => {
                const { data, error } = await getSupabase()
                    .from("expenses")
                    .select("*")
                    .order("id", { ascending: false });

                return {
                    isError: Boolean(error),
                    content: [
                        {
                            type: "text" as const,
                            text: error
                                ? "Unable to load expenses."
                                : JSON.stringify(data)
                        }
                    ]
                };
            }
        );

        server.tool(
            "get_expense_summary",
            "Get spending and budget summary",
            {},
            async () => {
                const { data, error } = await getSupabase()
                    .from("expenses")
                    .select("*");

                if (error) {
                    return {
                        isError: true,
                        content: [
                            {
                                type: "text" as const,
                                text: "Unable to retrieve summary."
                            }
                        ]
                    };
                }

                const expenses = data || [];

                const total = expenses
                    .filter(e => e.status !== "Rejected")
                    .reduce(
                        (sum, e) => sum + Number(e.amount),
                        0
                    );

                return {
                    content: [
                        {
                            type: "text" as const,
                            text: JSON.stringify({
                                currency: "INR",
                                total_expenses: total,
                                monthly_budget: 75000,
                                remaining_budget: 75000 - total,
                                pending_approvals: expenses.filter(
                                    e => e.status === "Pending"
                                ).length,
                                expense_count: expenses.length
                            })
                        }
                    ]
                };
            }
        );
    },
    {},
    {
        basePath: "/api",
        maxDuration: 60,
        verboseLogs: true
    }
);

async function protectedHandler(req: Request) {
    const url = new URL(req.url);
    const key = url.searchParams.get("key");
    const expected = process.env.MCP_ACCESS_KEY;

    if (!expected || key !== expected) {
        return new Response("Unauthorized", {
            status: 401
        });
    }

    return handler(req);
}

export {
    protectedHandler as GET,
    protectedHandler as POST,
    protectedHandler as DELETE
};
