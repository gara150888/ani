import { NextResponse } from "next/server"
import { addTeamToChallenge, getChallenge } from "@/features/challenges/actions"

/**
 * GET /api/challenges/[id]/teams
 * Returns all teams for a challenge with player counts
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const result = await getChallenge(id)

  if (!result.success) {
    return NextResponse.json(
      { success: false, message: result.message },
      { status: 404 }
    )
  }

  const teams = result.challenge.teams.map((t: { id: string; name: string; teamNumber: number; players: Array<{ id: string }> }) => ({
    id: t.id,
    name: t.name,
    teamNumber: t.teamNumber,
    playerCount: t.players.length
  }))

  return NextResponse.json({
    success: true,
    challengeId: id,
    teams
  })
}

/**
 * POST /api/challenges/[id]/teams
 * Body: { name: string }
 * Adds a new team to the challenge
 */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  try {
    const body = await request.json()
    const { name } = body

    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return NextResponse.json(
        { success: false, message: "Team name is required" },
        { status: 400 }
      )
    }

    const result = await addTeamToChallenge(id, name.trim())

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
