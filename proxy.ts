
import { NextRequest, NextResponse } from "next/server";

export function proxy(request: NextRequest) {
    const key = process.env.DEMO_ACCESS_KEY;
    const authorization = request.headers.get("authorization");

    if (key && authorization) {
        const expected =
            "Basic " +
            Buffer.from("admin:" + key).toString("base64");

        if (authorization === expected) {
            return NextResponse.next();
        }
    }

    return new NextResponse("Authentication required", {
        status: 401,
        headers: {
            "WWW-Authenticate": 'Basic realm="SpendPilot"',
            "Cache-Control": "no-store"
        }
    });
}

export const config = {
    matcher: ["/", "/api/expenses/:path*"]
};
