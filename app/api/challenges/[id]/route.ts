import { NextResponse } from "next/server"
import { getChallenge, updateChallenge, deleteChallenge } from "@/features/challenges/actions"

/**
 * GET /api/challenges/[id]
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const result = await getChallenge(id)

  if (result.success) {
    return NextResponse.json(result)
  } else {
    return NextResponse.json(
      { success: false, message: result.message },
      { status: 404 }
    )
  }
}

/**
 * PUT /api/challenges/[id]
 * Body: Partial<CreateChallengeInput> (without teams)
 */
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  try {
    const body = await request.json()
    const result = await updateChallenge({ ...body, id })

    if (result.success) {
      return NextResponse.json(result)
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

/**
 * DELETE /api/challenges/[id]
 */
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const result = await deleteChallenge(id)

  if (result.success) {
    return NextResponse.json(result)
  } else {
    return NextResponse.json(
      { success: false, message: result.message },
      { status: 400 }
    )
  }
}
