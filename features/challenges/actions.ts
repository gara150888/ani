'use server'

import db from "@/lib/db"
import { currentUser } from "@clerk/nextjs/server"

type MatchType = "SOLO" | "DUO" | "SQUAD"

type CreateChallengeInput = {
  gameId?: string | null
  customGameName?: string | null
  match_type: MatchType
  isPrivate?: boolean
  password?: string | null
  entry_fee?: number
  prize_pool?: number
  room_id?: string | null
  room_pass?: string | null
  teams?: CreateTeamInput[]
}

type CreateTeamInput = {
  name: string
  players?: string[]
}

type JoinChallengeInput = {
  challengeId: string
  teamId?: string
  slot?: number
}

type UpdateChallengeInput = Partial<Omit<CreateChallengeInput, 'teams'>> & { id: string }

function validateMatchType(match_type: string): match_type is MatchType {
  return ["SOLO", "DUO", "SQUAD"].includes(match_type)
}

function getDefaultTeamsForMatchType(match_type: MatchType): string[] {
  switch (match_type) {
    case "SOLO":
      return ["Team 1"]
    case "DUO":
      return ["Team 1", "Team 2"]
    case "SQUAD":
      return ["Team 1", "Team 2", "Team 3", "Team 4"]
    default:
      return ["Team 1"]
  }
}

async function getDbUserFromAuth() {
  const user = await currentUser()
  if (!user) return null
  return db.user.findUnique({ where: { clerkId: user.id } })
}

export async function createChallenge(data: CreateChallengeInput) {
  try {
    const dbUser = await getDbUserFromAuth()
    if (!dbUser) return { success: false, message: "Unauthorized" }

    const { gameId, customGameName, match_type, isPrivate = false, password = null, entry_fee = 0, prize_pool = 0, room_id = null, room_pass = null, teams: inputTeams } = data

    if (!validateMatchType(match_type)) {
      return { success: false, message: "Invalid match type. Must be SOLO, DUO, or SQUAD" }
    }

    if (gameId) {
      const game = await db.game.findUnique({ where: { id: gameId } })
      if (!game) return { success: false, message: "Game not found" }
    }

    if (!gameId && !customGameName) {
      return { success: false, message: "Either gameId or customGameName is required" }
    }

    if (isPrivate && !password) {
      return { success: false, message: "Password is required for private challenges" }
    }

    if (entry_fee < 0 || prize_pool < 0) {
      return { success: false, message: "Entry fee and prize pool cannot be negative" }
    }

    if (inputTeams && inputTeams.length > 0) {
      const totalPlayers = inputTeams.reduce((sum, team) => sum + (team.players?.length || 0), 0)
      if (totalPlayers > 50) {
        return { success: false, message: "Maximum 50 players allowed per challenge" }
      }
    }

    const result = await db.$transaction(async (tx) => {
      const challenge = await tx.challenge.create({
        data: {
          creatorId: dbUser.id,
          gameId: gameId || null,
          customGameName: customGameName || null,
          match_type,
          isPrivate,
          password: password || null,
          entry_fee,
          prize_pool,
          room_id: room_id || null,
          room_pass: room_pass || null,
          status: true,
        },
      })

      const teamsToCreate = inputTeams && inputTeams.length > 0
        ? inputTeams
        : getDefaultTeamsForMatchType(match_type).map((name, index) => ({
            name,
            players: [] as string[]
          }))

      const createdTeams = []
      for (let i = 0; i < teamsToCreate.length; i++) {
        const team = teamsToCreate[i]
        const teamRecord = await tx.challengeTeam.create({
          data: {
            challengeId: challenge.id,
            name: team.name,
            teamNumber: i + 1,
          },
        })

        if (team.players && team.players.length > 0) {
          for (let j = 0; j < team.players.length; j++) {
            const clerkId = team.players[j]
            const playerUser = await tx.user.findUnique({
              where: { clerkId },
            })
            if (!playerUser) continue

            await tx.challengePlayer.create({
              data: {
                userId: playerUser.id,
                teamId: teamRecord.id,
                slot: j + 1,
              },
            })
          }
        }

        createdTeams.push(teamRecord)
      }

      const totalPlayersAdded = teamsToCreate.reduce((sum, team) => sum + (team.players?.length || 0), 0)
      if (totalPlayersAdded === 0) {
        await tx.challengePlayer.create({
          data: {
            userId: dbUser.id,
            teamId: createdTeams[0].id,
            slot: 1,
          },
        })
      }

      return { challenge, teams: createdTeams }
    })

    return {
      success: true,
      message: "Challenge created successfully",
      challenge: {
        id: result.challenge.id,
        creatorId: result.challenge.creatorId,
        gameId: result.challenge.gameId,
        customGameName: result.challenge.customGameName,
        match_type: result.challenge.match_type,
        isPrivate: result.challenge.isPrivate,
        entry_fee: result.challenge.entry_fee,
        prize_pool: result.challenge.prize_pool,
        status: result.challenge.status,
        createdAt: result.challenge.createdAt.toISOString(),
        teams: result.teams.map(t => ({ id: t.id, name: t.name, teamNumber: t.teamNumber })),
      }
    }
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    console.error("Error creating challenge:", message)
    return { success: false, message: `Failed to create challenge: ${message}` }
  }
}

export async function getChallenge(id: string) {
  try {
    const challenge = await db.challenge.findUnique({
      where: { id },
      include: {
        creator: { select: { id: true, name: true, image: true } },
        game: true,
        teams: {
          orderBy: { teamNumber: 'asc' },
          include: {
            players: {
              orderBy: { slot: 'asc' },
              include: {
                user: { select: { id: true, name: true, image: true } }
              }
            }
          }
        }
      }
    })

    if (!challenge) {
      return { success: false, message: "Challenge not found" }
    }

    return { success: true, challenge: JSON.parse(JSON.stringify(challenge)) }
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    console.error("Error fetching challenge:", message)
    return { success: false, message }
  }
}

export async function getChallenges(options?: { gameId?: string; status?: boolean; match_type?: MatchType }) {
  try {
    const whereClause: Record<string, unknown> = {}
    if (options?.gameId) whereClause.gameId = options.gameId
    if (options?.status !== undefined) whereClause.status = options.status
    if (options?.match_type) whereClause.match_type = options.match_type

    const challenges = await db.challenge.findMany({
      where: whereClause,
      orderBy: { createdAt: 'desc' },
      include: {
        creator: { select: { id: true, name: true, image: true } },
        game: true,
        teams: {
          orderBy: { teamNumber: 'asc' },
          include: {
            players: {
              orderBy: { slot: 'asc' },
              include: {
                user: { select: { id: true, name: true, image: true } }
              }
            }
          }
        }
      }
    })

    return { success: true, challenges: JSON.parse(JSON.stringify(challenges)) }
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    console.error("Error fetching challenges:", message)
    return { success: false, message }
  }
}

export async function updateChallenge(data: UpdateChallengeInput) {
  try {
    const { id, ...updateData } = data
    if (!id) return { success: false, message: "Challenge ID is required" }

    const dbUser = await getDbUserFromAuth()
    if (!dbUser) return { success: false, message: "Unauthorized" }

    const existingChallenge = await db.challenge.findUnique({ where: { id } })
    if (!existingChallenge) return { success: false, message: "Challenge not found" }

    const email = dbUser.email
    const admin = await db.admin.findUnique({ where: { email } })
    if (existingChallenge.creatorId !== dbUser.id && !admin) {
      return { success: false, message: "Not authorized to update this challenge" }
    }

    const cleanedData: Record<string, unknown> = {}
    Object.entries(updateData).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        cleanedData[key] = value
      }
    })

    if (Object.keys(cleanedData).length === 0) {
      return { success: false, message: "No data to update" }
    }

    if (cleanedData.gameId && typeof cleanedData.gameId === 'string') {
      const game = await db.game.findUnique({ where: { id: cleanedData.gameId } })
      if (!game) return { success: false, message: "Game not found" }
    }

    const challenge = await db.challenge.update({
      where: { id },
      data: cleanedData,
    })

    return { success: true, message: "Challenge updated successfully", challenge }
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    console.error("Error updating challenge:", message)
    return { success: false, message: `Failed to update challenge: ${message}` }
  }
}

export async function deleteChallenge(id: string) {
  try {
    const dbUser = await getDbUserFromAuth()
    if (!dbUser) return { success: false, message: "Unauthorized" }

    const challenge = await db.challenge.findUnique({ where: { id } })
    if (!challenge) return { success: false, message: "Challenge not found" }

    const email = dbUser.email
    const admin = await db.admin.findUnique({ where: { email } })
    if (challenge.creatorId !== dbUser.id && !admin) {
      return { success: false, message: "Not authorized to delete this challenge" }
    }

    await db.challenge.delete({ where: { id } })

    return { success: true, message: "Challenge deleted successfully" }
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    console.error("Error deleting challenge:", message)
    return { success: false, message: `Failed to delete challenge: ${message}` }
  }
}

export async function addTeamToChallenge(challengeId: string, name: string) {
  try {
    const dbUser = await getDbUserFromAuth()
    if (!dbUser) return { success: false, message: "Unauthorized" }

    const challenge = await db.challenge.findUnique({ where: { id: challengeId } })
    if (!challenge) return { success: false, message: "Challenge not found" }

    const maxTeams = challenge.match_type === "SOLO" ? 1 : challenge.match_type === "DUO" ? 2 : 4
    const existingTeams = await db.challengeTeam.count({ where: { challengeId } })
    if (existingTeams >= maxTeams) {
      return { success: false, message: `Maximum ${maxTeams} teams allowed for ${challenge.match_type} mode` }
    }

    const team = await db.challengeTeam.create({
      data: {
        challengeId,
        name,
        teamNumber: existingTeams + 1,
      },
    })

    return { success: true, message: "Team added successfully", team }
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    console.error("Error adding team:", message)
    return { success: false, message: `Failed to add team: ${message}` }
  }
}

export async function joinChallenge(data: JoinChallengeInput) {
  try {
    const dbUser = await getDbUserFromAuth()
    if (!dbUser) return { success: false, message: "Unauthorized" }

    const { challengeId, teamId, slot } = data

    const challenge = await db.challenge.findUnique({
      where: { id: challengeId },
      include: { teams: true }
    })
    if (!challenge) return { success: false, message: "Challenge not found" }
    if (!challenge.status) return { success: false, message: "Challenge is closed" }

    const maxPlayersPerTeam = getMaxPlayersPerTeam(challenge.match_type)

    let targetTeamId = teamId
    if (!targetTeamId) {
      const teamsWithCounts = await Promise.all(
        challenge.teams.map(async (team) => {
          const playerCount = await db.challengePlayer.count({ where: { teamId: team.id } })
          return { ...team, playerCount }
        })
      )
      const sorted = teamsWithCounts.sort((a, b) => a.playerCount - b.playerCount)
      const selectedTeam = sorted[0]
      if (selectedTeam.playerCount >= maxPlayersPerTeam) {
        return { success: false, message: "All teams are full" }
      }
      targetTeamId = selectedTeam.id
    }

    const targetTeam = challenge.teams.find(t => t.id === targetTeamId)
    if (!targetTeam) return { success: false, message: "Team not found" }

    const currentPlayers = await db.challengePlayer.count({ where: { teamId: targetTeamId } })
    if (currentPlayers >= maxPlayersPerTeam) {
      return { success: false, message: "Selected team is full" }
    }

    const existingJoins = await db.challengePlayer.findMany({
      where: {
        userId: dbUser.id,
        team: { challengeId }
      }
    })
    if (existingJoins.length > 0) {
      return { success: false, message: "You have already joined this challenge" }
    }

    const usedSlots = await db.challengePlayer.findMany({
      where: { teamId: targetTeamId },
      select: { slot: true }
    })
    const usedSlotNumbers = usedSlots.map(s => s.slot)
    const newSlot = slot && !usedSlotNumbers.includes(slot) ? slot : Math.min(...Array.from({ length: maxPlayersPerTeam }, (_, i) => i + 1).filter(n => !usedSlotNumbers.includes(n)))

    await db.challengePlayer.create({
      data: {
        userId: dbUser.id,
        teamId: targetTeamId,
        slot: newSlot,
      },
    })

    return { success: true, message: "Successfully joined challenge", teamId: targetTeamId, slot: newSlot }
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    console.error("Error joining challenge:", message)
    return { success: false, message: `Failed to join challenge: ${message}` }
  }
}

export async function leaveChallenge(challengeId: string) {
  try {
    const dbUser = await getDbUserFromAuth()
    if (!dbUser) return { success: false, message: "Unauthorized" }

    const entry = await db.challengePlayer.findFirst({
      where: {
        userId: dbUser.id,
        team: { challengeId }
      },
      include: { team: true }
    })

    if (!entry) return { success: false, message: "You have not joined this challenge" }

    await db.challengePlayer.delete({ where: { id: entry.id } })

    return { success: true, message: "Left challenge successfully" }
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    console.error("Error leaving challenge:", message)
    return { success: false, message: `Failed to leave challenge: ${message}` }
  }
}

function getMaxPlayersPerTeam(matchType: MatchType): number {
  switch (matchType) {
    case "SOLO": return 1
    case "DUO": return 2
    case "SQUAD": return 4
    default: return 1
  }
}

export async function getMyChallenges() {
  try {
    const dbUser = await getDbUserFromAuth()
    if (!dbUser) return { success: false, message: "Unauthorized" }

    const challenges = await db.challenge.findMany({
      where: {
        OR: [
          { creatorId: dbUser.id },
          { teams: { some: { players: { some: { userId: dbUser.id } } } } }
        ]
      },
      include: {
        creator: { select: { id: true, name: true, image: true } },
        game: true,
        teams: {
          orderBy: { teamNumber: 'asc' },
          include: {
            players: {
              orderBy: { slot: 'asc' },
              include: {
                user: { select: { id: true, name: true, image: true } }
              }
            }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    })

    return { success: true, challenges: JSON.parse(JSON.stringify(challenges)) }
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    console.error("Error fetching my challenges:", message)
    return { success: false, message }
  }
}

export async function getAvailableChallenges(limit = 20) {
  try {
    const challenges = await db.challenge.findMany({
      where: {
        status: true,
        isPrivate: false
      },
      include: {
        creator: { select: { id: true, name: true, image: true } },
        game: true,
        teams: {
          include: {
            players: {
              include: {
                user: { select: { id: true, name: true, image: true } }
              }
            }
          }
        }
      },
      orderBy: { createdAt: 'desc' },
      take: limit
    })

    const availableChallenges = challenges.filter(challenge => {
      const maxPlayersPerTeam = getMaxPlayersPerTeam(challenge.match_type)
      const allSlotsFilled = challenge.teams.every(team =>
        team.players.length >= maxPlayersPerTeam
      )
      return !allSlotsFilled
    })

    return { success: true, challenges: JSON.parse(JSON.stringify(availableChallenges)) }
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    console.error("Error fetching available challenges:", message)
    return { success: false, message }
  }
}
