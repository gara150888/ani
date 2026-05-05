'use client'

import { useState } from 'react'
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Gamepad2, Trophy, Users, Calendar } from "lucide-react"
import { Match } from "@/features/matches/types"
import { JoinedMatchCard } from "./JoinedMatchCard"
import { LoadingState } from "@/components/shared/LoadingState"

interface JoinedPageProps {
  data: { success: true; matches: Match[] } | { success: false; message: string }
}

export default function JoinedPage({ data }: JoinedPageProps) {
  const [isLoading, _setIsLoading] = useState(false)

  if (isLoading) {
    return (
      <div className="container mx-auto p-4 lg:p-8 space-y-8">
        <div className="space-y-2">
          <Skeleton className="h-10 w-48" />
          <Skeleton className="h-5 w-64" />
        </div>
        <LoadingState />
      </div>
    )
  }

  if (!data.success || data.matches.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center space-y-3">
          <Gamepad2 className="w-12 h-12 text-muted-foreground mx-auto" />
          <p className="text-lg font-medium text-muted-foreground">
            No matches joined yet
          </p>
          <p className="text-sm text-muted-foreground/70">
            Join some matches to see them here.
          </p>
        </div>
      </div>
    )
  }

  const matches = data.matches

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-4 lg:p-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-primary" />
              <h1 className="text-2xl font-semibold tracking-tight">My Matches</h1>
            </div>
            <div className="flex gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <Users className="w-3.5 h-3.5" />
                {matches.length} matches joined
              </span>
            </div>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {matches.map((match) => (
            <JoinedMatchCard key={match.id} match={match} />
          ))}
        </div>
      </div>
    </div>
  )
}
