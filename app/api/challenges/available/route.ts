import { NextResponse } from "next/server"
import { getAvailableChallenges } from "@/features/challenges/actions"

/**
 * GET /api/challenges/available
 * Query params (optional):
 * - limit: number of challenges to return (default 20)
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const limitParam = searchParams.get("limit")
  const limit = limitParam ? Math.min(parseInt(limitParam, 10), 100) : 20 // max 100

  const result = await getAvailableChallenges(limit)

  if (result.success) {
    return NextResponse.json(result)
  } else {
    return NextResponse.json(
      { success: false, message: result.message },
      { status: 500 }
    )
  }
}
