import { NextResponse } from "next/server"
import { getChallenges, createChallenge } from "@/features/challenges/actions"

/**
 * GET /api/challenges
 * Query params (optional):
 * - gameId: filter by game
 * - status: filter by status (true/false)
 * - match_type: filter by match type (SOLO, DUO, SQUAD)
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const gameId = searchParams.get("gameId")
  const status = searchParams.get("status") === "true" ? true : searchParams.get("status") === "false" ? false : undefined
  const match_type = searchParams.get("match_type") as "SOLO" | "DUO" | "SQUAD" | null

  const result = await getChallenges({
    ...(gameId && { gameId }),
    ...(status !== undefined && { status }),
    ...(match_type && { match_type }),
  })

  if (result.success) {
    return NextResponse.json(result)
  } else {
    return NextResponse.json(
      { success: false, message: result.message },
      { status: 500 }
    )
  }
}

/**
 * POST /api/challenges
 * Body: CreateChallengeInput
 */
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const result = await createChallenge(body)

    if (result.success) {
      return NextResponse.json(result, { status: 201 })
    } else {
      return NextResponse.json(
        { success: false, message: result.message },
        { status: 400 }
      )
    }
  } catch (error) {
    console.error("Invalid JSON:", error)
    return NextResponse.json(
      { success: false, message: "Invalid request body" },
      { status: 400 }
    )
  }
}
