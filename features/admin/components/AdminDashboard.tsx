'use client'

import { useEffect, useState, useCallback } from 'react'
import { Button } from "@/components/ui/button"
import { toast } from "sonner"
import { PlusCircle, Gamepad2 } from "lucide-react"
import { deleteAdmin } from "@/features/admin/actions"
import { Game, Match, Admin, GameForm, MatchForm } from "@/features/admin/types"
import { GamesList } from "@/features/admin/components/GamesList"
import { MatchesList } from "@/features/admin/components/MatchesList"
import { AdminsList } from "@/features/admin/components/AdminsList"
import { GameDialog } from "@/features/admin/components/GameDialog"
import { MatchDialog } from "@/features/admin/components/MatchDialog"
import { DeleteDialog } from "@/features/admin/components/DeleteDialog"

export default function AdminDashboard({ admins }: { admins: Admin[] }) {
  const [activeTab, setActiveTab] = useState<'games' | 'matches' | 'admins'>('games')
  const [games, setGames] = useState<Game[]>([])
  const [matches, setMatches] = useState<Match[]>([])
  const [loading, setLoading] = useState(true)

  const [gameDialogOpen, setGameDialogOpen] = useState(false)
  const [matchDialogOpen, setMatchDialogOpen] = useState(false)
  const [deleteGameDialogOpen, setDeleteGameDialogOpen] = useState(false)
  const [deleteMatchDialogOpen, setDeleteMatchDialogOpen] = useState(false)
  const [deleteAdminDialogOpen, setDeleteAdminDialogOpen] = useState(false)
  const [selectedGame, setSelectedGame] = useState<Game | null>(null)
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null)
  const [selectedAdmin, setSelectedAdmin] = useState<Admin | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [adminsList, setAdminsList] = useState<Admin[]>(admins)

  const [gameForm, setGameForm] = useState<GameForm>({
    game_name: '',
    game_description: '',
    game_image: '',
    game_banner_image: '',
    game_mode_type: 'BR',
    game_status: true
  })

  const [matchForm, setMatchForm] = useState<MatchForm>({
    gameId: '',
    poster_img: '',
    join_status: true,
    join_fee: 0,
    rules: '',
    prize_pool: 0,
    match_type: 'SOLO',
    max_players: 0,
    description: '',
    start_time: '',
    end_time: ''
  })

  const [availableGames, setAvailableGames] = useState<{ id: string, game_name: string }[]>([])

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      if (activeTab === 'games') {
        const res = await fetch('/api/games')
        const data = await res.json()
        if (data.success) setGames(data.games)
      } else {
        const res = await fetch('/api/matches')
        const data = await res.json()
        if (data.success) setMatches(data.matches)
      }
    } catch {
      console.error("Failed to fetch data")
      toast.error("Failed to fetch data")
    } finally {
      setLoading(false)
    }
  }, [activeTab])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const handleOpenGameDialog = (game?: Game) => {
    if (game) {
      setSelectedGame(game)
      setGameForm({
        game_name: game.game_name,
        game_description: game.game_description,
        game_image: game.game_image,
        game_banner_image: game.game_banner_image,
        game_mode_type: game.game_mode_type,
        game_status: game.game_status
      })
    } else {
      setSelectedGame(null)
      setGameForm({
        game_name: '',
        game_description: '',
        game_image: '',
        game_banner_image: '',
        game_mode_type: 'BR',
        game_status: true
      })
    }
    setGameDialogOpen(true)
  }

  const handleGameSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const payload = selectedGame
        ? { ...gameForm, id: selectedGame.id }
        : gameForm

      const res = await fetch('/api/games', {
        method: selectedGame ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      const data = await res.json()
      if (data.success) {
        toast.success(selectedGame ? "Game updated successfully" : "Game created successfully")
        setGameDialogOpen(false)
        fetchData()
      } else {
        toast.error(data.message || "Operation failed")
      }
    } catch {
      toast.error("Something went wrong")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeleteGame = async () => {
    if (!selectedGame) return
    setIsSubmitting(true)
    try {
      const res = await fetch(`/api/games`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: selectedGame.id })
      })
      const data = await res.json()
      if (data.success) {
        toast.success("Game deleted successfully")
        setDeleteGameDialogOpen(false)
        fetchData()
      } else {
        toast.error(data.message || "Failed to delete game")
      }
    } catch {
      toast.error("Something went wrong")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleOpenMatchDialog = async (match?: Match) => {
    if (match) {
      setSelectedMatch(match)
      setMatchForm({
        gameId: match.gameId,
        poster_img: match.poster_img,
        join_status: match.join_status,
        join_fee: match.join_fee,
        rules: match.rules,
        prize_pool: match.prize_pool,
        match_type: match.match_type,
        max_players: match.max_players,
        description: match.description,
        start_time: match.start_time.slice(0, 16),
        end_time: match.end_time.slice(0, 16)
      })
    } else {
      setSelectedMatch(null)
      setMatchForm({
        gameId: '',
        poster_img: '',
        join_status: true,
        join_fee: 0,
        rules: '',
        prize_pool: 0,
        match_type: 'SOLO',
        max_players: 0,
        description: '',
        start_time: '',
        end_time: ''
      })
    }
    const res = await fetch('/api/games')
    const data = await res.json()
    if (data.success) setAvailableGames(data.games.map((g: Game) => ({ id: g.id, game_name: g.game_name })))
    setMatchDialogOpen(true)
  }

  const handleMatchSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const payload = selectedMatch
        ? { ...matchForm, id: selectedMatch.id }
        : matchForm

      const res = await fetch('/api/matches', {
        method: selectedMatch ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      const data = await res.json()
      if (data.success) {
        toast.success(selectedMatch ? "Match updated successfully" : "Match created successfully")
        setMatchDialogOpen(false)
        fetchData()
      } else {
        toast.error(data.message || "Operation failed")
      }
    } catch {
      toast.error("Something went wrong")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeleteMatch = async () => {
    if (!selectedMatch) return
    setIsSubmitting(true)
    try {
      const res = await fetch(`/api/matches`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: selectedMatch.id })
      })
      const data = await res.json()
      if (data.success) {
        toast.success("Match deleted successfully")
        setDeleteMatchDialogOpen(false)
        fetchData()
      } else {
        toast.error(data.message || "Failed to delete match")
      }
    } catch {
      toast.error("Something went wrong")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeleteAdmin = async () => {
    if (!selectedAdmin) return
    setIsSubmitting(true)
    try {
      await deleteAdmin(selectedAdmin.id)
      toast.success("Admin deleted successfully")
      setDeleteAdminDialogOpen(false)
      setAdminsList(prev => prev.filter(a => a.id !== selectedAdmin.id))
    } catch {
      toast.error("Failed to delete admin")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="container mx-auto p-4 lg:p-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Gamepad2 className="w-5 h-5 text-primary" />
            <h1 className="text-2xl font-semibold tracking-tight">Admin Dashboard</h1>
          </div>
          <p className="text-muted-foreground">
            Manage games and matches
          </p>
        </div>
        <div className="flex gap-2">
          {activeTab === 'games' ? (
            <Button onClick={() => handleOpenGameDialog()} className="gap-2">
              <PlusCircle className="w-4 h-4" />
              Add Game
            </Button>
          ) : (
            <Button onClick={() => handleOpenMatchDialog()} className="gap-2">
              <PlusCircle className="w-4 h-4" />
              Add Match
            </Button>
          )}
        </div>
      </div>

      <div className="flex gap-4 border-b">
        <button
          onClick={() => setActiveTab('games')}
          className={`pb-3 px-1 font-medium transition-colors ${activeTab === 'games'
            ? 'border-b-2 border-primary text-primary'
            : 'text-muted-foreground hover:text-foreground'
            }`}
        >
          Games
        </button>
        <button
          onClick={() => setActiveTab('matches')}
          className={`pb-3 px-1 font-medium transition-colors ${activeTab === 'matches'
            ? 'border-b-2 border-primary text-primary'
            : 'text-muted-foreground hover:text-foreground'
            }`}
        >
          Matches
        </button>
        <button
          onClick={() => setActiveTab('admins')}
          className={`pb-3 px-1 font-medium transition-colors ${activeTab === 'admins'
            ? 'border-b-2 border-primary text-primary'
            : 'text-muted-foreground hover:text-foreground'
            }`}
        >
          Admins
        </button>
      </div>

      {activeTab === 'games' && (
        <GamesList
          games={games}
          loading={loading}
          onEdit={handleOpenGameDialog}
          onDelete={(game) => {
            setSelectedGame(game)
            setDeleteGameDialogOpen(true)
          }}
        />
      )}

      {activeTab === 'matches' && (
        <MatchesList
          matches={matches}
          loading={loading}
          onEdit={handleOpenMatchDialog}
          onDelete={(match) => {
            setSelectedMatch(match)
            setDeleteMatchDialogOpen(true)
          }}
        />
      )}

      {activeTab === 'admins' && (
        <AdminsList
          admins={adminsList}
          onDelete={(admin) => {
            setSelectedAdmin(admin)
            setDeleteAdminDialogOpen(true)
          }}
        />
      )}

      <GameDialog
        open={gameDialogOpen}
        onOpenChange={setGameDialogOpen}
        selectedGame={selectedGame}
        form={gameForm}
        onSubmit={handleGameSubmit}
        onFormChange={setGameForm}
        isSubmitting={isSubmitting}
      />

      <MatchDialog
        open={matchDialogOpen}
        onOpenChange={setMatchDialogOpen}
        selectedMatch={selectedMatch}
        form={matchForm}
        availableGames={availableGames}
        onSubmit={handleMatchSubmit}
        onFormChange={setMatchForm}
        isSubmitting={isSubmitting}
      />

      <DeleteDialog
        open={deleteGameDialogOpen}
        onOpenChange={setDeleteGameDialogOpen}
        title="Delete Game"
        description={`Are you sure you want to delete "${selectedGame?.game_name}"? This will also delete all associated matches.`}
        onConfirm={handleDeleteGame}
      />

      <DeleteDialog
        open={deleteMatchDialogOpen}
        onOpenChange={setDeleteMatchDialogOpen}
        title="Delete Match"
        description="Are you sure you want to delete this match? This action cannot be undone."
        onConfirm={handleDeleteMatch}
      />

      <DeleteDialog
        open={deleteAdminDialogOpen}
        onOpenChange={setDeleteAdminDialogOpen}
        title="Delete Admin"
        description={`Are you sure you want to remove "${selectedAdmin?.email}" from admin access? This action cannot be undone.`}
        onConfirm={handleDeleteAdmin}
      />
    </div>
  )
}
