import { NextRequest, NextResponse } from "next/server";
import { joinMatch } from "@/features/matches/actions";

export async function POST(req: NextRequest) {
    try {
        const { matchId } = await req.json();

        const result = await joinMatch(matchId);

        if (!result.success) {
            return NextResponse.json(
                { success: false, error: result.error },
                { status: 400 }
            );
        }

        return NextResponse.json({ success: true });

    } catch (err: any) {
        return NextResponse.json(
            { success: false, error: err.message },
            { status: 400 }
        );
    }
}