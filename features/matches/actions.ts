'use server'

import db from "@/lib/db"
import { currentUser } from "@clerk/nextjs/server"
import { Match, CreateMatchInput, UpdateMatchInput } from "./types"

async function getDbUserFromAuth() {
  const user = await currentUser()
  if (!user) return null
  return db.user.findUnique({ where: { clerkId: user.id } })
}

export async function createMatch(data: CreateMatchInput) {
  try {
    const user = await currentUser()
    if (!user) return { success: false, message: "Unauthorized" }

    const email = user.emailAddresses[0]?.emailAddress
    const admin = await db.admin.findUnique({ where: { email } })
    if (!admin) return { success: false, message: "Admin access required" }

    const startTime = new Date(data.start_time)
    const endTime = new Date(data.end_time)

    const match = await db.match.create({
      data: {
        gameId: data.gameId,
        poster_img: data.poster_img,
        join_status: data.join_status,
        join_fee: data.join_fee,
        rules: data.rules || "",
        prize_pool: data.prize_pool,
        match_type: data.match_type,
        max_players: data.max_players,
        description: data.description || "",
        start_time: startTime,
        end_time: endTime,
      },
    })

    return { success: true, message: "Match created successfully", match }
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    return { success: false, message: `Failed to create match: ${message}` }
  }
}

export async function updateMatch(data: UpdateMatchInput) {
  try {
    const user = await currentUser()
    if (!user) return { success: false, message: "Unauthorized" }

    const email = user.emailAddresses[0]?.emailAddress
    const admin = await db.admin.findUnique({ where: { email } })
    if (!admin) return { success: false, message: "Admin access required" }

    const { id, ...updateData } = data
    if (Object.keys(updateData).length === 0) {
      return { success: false, message: "No data to update" }
    }

    const updatePayload: Record<string, unknown> = { ...updateData }
    if (updateData.start_time) {
      updatePayload.start_time = new Date(updateData.start_time)
    }
    if (updateData.end_time) {
      updatePayload.end_time = new Date(updateData.end_time)
    }

    const match = await db.match.update({
      where: { id },
      data: updatePayload,
    })

    return { success: true, message: "Match updated successfully", match }
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    return { success: false, message: `Failed to update match: ${message}` }
  }
}

export async function deleteMatch(id: string) {
  try {
    const user = await currentUser()
    if (!user) return { success: false, message: "Unauthorized" }

    const email = user.emailAddresses[0]?.emailAddress
    const admin = await db.admin.findUnique({ where: { email } })
    if (!admin) return { success: false, message: "Admin access required" }

    await db.match.delete({ where: { id } })

    return { success: true, message: "Match deleted successfully" }
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    return { success: false, message: `Failed to delete match: ${message}` }
  }
}

export async function getMatch(gameId: string): Promise<{ success: true; match: Match[] } | { success: false; message: string }> {
  try {
    const matches = await db.match.findMany({
      where: { gameId },
      include: { game: true },
      orderBy: { createdAt: 'desc' }
    })
    return { success: true, match: JSON.parse(JSON.stringify(matches)) }
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    return { success: false, message }
  }
}

export async function getAllMatches() {
  try {
    const matches = await db.match.findMany({
      include: { game: true },
      orderBy: { createdAt: 'desc' }
    })
    return { success: true, matches }
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    return { success: false, message }
  }
}

export async function getMatchById(id: string) {
  try {
    const match = await db.match.findUnique({
      where: { id },
      include: { game: true }
    })
    if (!match) return { success: false, message: "Match not found" }
    return { success: true, match }
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    return { success: false, message: `Failed to fetch match: ${message}` }
  }
}

export async function getMyJoinedMatches() {
  try {
    const dbUser = await getDbUserFromAuth()
    if (!dbUser) return { success: false, message: "Unauthorized" }

    const matchPlayers = await db.matchPlayer.findMany({
      where: { userId: dbUser.id },
      include: { match: { include: { game: true } } },
      orderBy: { createdAt: 'desc' }
    })

    const matches = matchPlayers.map(mp => mp.match)

    return { success: true, matches: JSON.parse(JSON.stringify(matches)) }
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    return { success: false, message }
  }
}

export async function joinMatch(matchId: string) {
  try {
    const user = await currentUser()
    if (!user) return { success: false, message: "Unauthorized" }

    const dbUser = await db.user.findUnique({
      where: { clerkId: user.id },
      include: { coins: true }
    })

    if (!dbUser) return { success: false, message: "User not found" }

    const match = await db.match.findUnique({
      where: { id: matchId }
    })

    if (!match) return { success: false, message: "Match not found" }

    if (!match.join_status) return { success: false, message: "Joining closed" }

    await db.$transaction(async (tx) => {

      const alreadyJoined = await tx.matchPlayer.findUnique({
        where: { userId_matchId: { userId: dbUser.id, matchId } }
      })

      if (alreadyJoined) throw new Error("Already joined")

      const playerCount = await tx.matchPlayer.count({ where: { matchId } })

      if (playerCount >= match.max_players) throw new Error("Match full")

      if (match.join_fee > 0) {

        if (!dbUser.coins || dbUser.coins.balance < match.join_fee) throw new Error("Insufficient balance")

        await tx.coins.update({
          where: { id: dbUser.coins.id },
          data: { balance: { decrement: match.join_fee } }
        })

        await tx.coinTransaction.create({
          data: {
            userId: dbUser.id,
            coinsId: dbUser.coins.id,
            amount: -match.join_fee,
            reason: `Joined match ${match.id}`
          }
        })
      }

      await tx.matchPlayer.create({
        data: { userId: dbUser.id, matchId }
      })
    })

    return { success: true }
  } catch (err: any) {
    return {
      success: false,
      error: err.message
    }
  }
}
