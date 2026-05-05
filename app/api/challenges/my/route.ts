import { NextResponse } from "next/server"
import { getMyChallenges } from "@/features/challenges/actions"

/**
 * GET /api/challenges/my
 * Returns challenges created by or joined by the current user
 */
export async function GET() {
  const result = await getMyChallenges()

  if (result.success) {
    return NextResponse.json(result)
  } else {
    return NextResponse.json(
      { success: false, message: result.message },
      { status: result.message === "Unauthorized" ? 401 : 500 }
    )
  }
}
