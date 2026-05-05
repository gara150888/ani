import { NextResponse } from "next/server"
import { leaveChallenge } from "@/features/challenges/actions"

/**
 * POST /api/challenges/[id]/leave
 */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const result = await leaveChallenge(id)

  if (result.success) {
    return NextResponse.json(result)
  } else {
    return NextResponse.json(
      { success: false, message: result.message },
      { status: 400 }
    )
  }
}
