import { NextResponse } from "next/server"
import { joinChallenge } from "@/features/challenges/actions"

/**
 * POST /api/challenges/[id]/join
 * Body: { teamId?: string, slot?: number }
 */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  try {
    const body = await request.json()
    const result = await joinChallenge({ challengeId: id, ...body })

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
