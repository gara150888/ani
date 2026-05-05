'use client'

import { useState, useEffect } from "react"
import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { createMatch } from "@/features/matches/actions"

import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { toast } from "sonner"
import { ChevronLeft } from "lucide-react"

type Game = {
  id: string
  game_name: string
  game_mode_type: string
}

// Validation schema
const formSchema = z.object({
  gameId: z.string().min(1, "Game selection is required"),
  poster_img: z.string().url("Must be a valid URL").min(1, "Poster image URL is required"),
  join_status: z.boolean(),
  join_fee: z.number().min(0, "Join fee cannot be negative"),
  rules: z.string().optional(),
  prize_pool: z.number().min(0, "Prize pool cannot be negative"),
  match_type: z.enum(["SOLO", "DUO", "SQUAD"] as const),
  max_players: z.number().min(1, "Max players must be at least 1"),
  description: z.string().optional(),
  start_time: z.string().refine(val => new Date(val) > new Date(), {
    message: "Start time must be in the future"
  }),
  end_time: z.string().refine(val => new Date(val) > new Date(), {
    message: "End time must be in the future"
  }),
})

type FormValues = z.infer<typeof formSchema>

export default function CreateMatchForm() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [games, setGames] = useState<Game[]>([])
  const [loadingGames, setLoadingGames] = useState(true)

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      gameId: "",
      poster_img: "",
      join_status: true,
      join_fee: 0,
      rules: "",
      prize_pool: 0,
      match_type: "SOLO",
      max_players: 0,
      description: "",
      start_time: "",
      end_time: "",
    },
  })

  useEffect(() => {
    async function fetchGames() {
      try {
        const res = await fetch('/api/games')
        const data = await res.json()
        if (data.success) {
          setGames(data.games)
        }
      } catch (error) {
        console.error("Failed to fetch games:", error)
      } finally {
        setLoadingGames(false)
      }
    }
    fetchGames()
  }, [])

  async function onSubmit(values: FormValues) {
    setIsSubmitting(true)

    const result = await createMatch(values)

    if (result.success) {
      toast.success("Match created successfully!")
      form.reset()
    } else {
      toast.error(result.message || "Failed to create match")
    }

    setIsSubmitting(false)
  }

  const router = useRouter();

  return (
    <div className="flex items-center justify-center flex-1 flex-col p-4">
      <div className="my-2 flex flex-start w-full max-w-2xl">
        <Button variant="outline" size={'icon'} onClick={() => router.back()}>
          <ChevronLeft />
        </Button>
      </div>
      <Card className="mx-auto w-full max-w-2xl">
        <CardHeader>
          <CardTitle>Create New Match</CardTitle>
          <CardDescription>
            Add a new match to a game. Fill in all required fields below.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <div className="px-4 space-y-4">

              {/* Game Selection */}
              <div className="space-y-1.5">
                <Label htmlFor="gameId">Select Game</Label>
                <Controller
                  control={form.control}
                  name="gameId"
                  render={({ field }) => (
                    <Select
                      value={field.value}
                      onValueChange={field.onChange}
                      disabled={loadingGames}
                    >
                      <SelectTrigger id="gameId">
                        <SelectValue placeholder={loadingGames ? "Loading games..." : "Select a game"} />
                      </SelectTrigger>
                      <SelectContent>
                        {games.map((game) => (
                          <SelectItem key={game.id} value={game.id}>
                            {game.game_name} ({game.game_mode_type})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                {form.formState.errors.gameId && (
                  <p className="text-sm text-destructive">{form.formState.errors.gameId.message}</p>
                )}
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Describe the match format, rules summary..."
                  className="min-h-[100px]"
                  {...form.register("description")}
                />
                {form.formState.errors.description && (
                  <p className="text-sm text-destructive">{form.formState.errors.description.message}</p>
                )}
              </div>

              {/* Poster Image */}
              <div className="space-y-1.5">
                <Label htmlFor="poster_img">Poster Image URL</Label>
                <Input
                  id="poster_img"
                  placeholder="https://..."
                  {...form.register("poster_img")}
                />
                <p className="text-xs text-muted-foreground">Promotional image for the match</p>
                {form.formState.errors.poster_img && (
                  <p className="text-sm text-destructive">{form.formState.errors.poster_img.message}</p>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                {/* Join Fee */}
                <div className="space-y-1.5">
                  <Label htmlFor="join_fee">Join Fee (Coins)</Label>
                  <Input
                    id="join_fee"
                    type="number"
                    min="0"
                    {...form.register("join_fee", { valueAsNumber: true })}
                  />
                  {form.formState.errors.join_fee && (
                    <p className="text-sm text-destructive">{form.formState.errors.join_fee.message}</p>
                  )}
                </div>

                {/* Prize Pool */}
                <div className="space-y-1.5">
                  <Label htmlFor="prize_pool">Prize Pool (Coins)</Label>
                  <Input
                    id="prize_pool"
                    type="number"
                    min="0"
                    {...form.register("prize_pool", { valueAsNumber: true })}
                  />
                  {form.formState.errors.prize_pool && (
                    <p className="text-sm text-destructive">{form.formState.errors.prize_pool.message}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                {/* Match Type */}
                <div className="space-y-1.5">
                  <Label htmlFor="match_type">Match Type</Label>
                  <Controller
                    control={form.control}
                    name="match_type"
                    render={({ field }) => (
                      <Select
                        value={field.value}
                        onValueChange={field.onChange}
                      >
                        <SelectTrigger id="match_type">
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="SOLO">Solo</SelectItem>
                          <SelectItem value="DUO">Duo</SelectItem>
                          <SelectItem value="SQUAD">Squad</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {form.formState.errors.match_type && (
                    <p className="text-sm text-destructive">{form.formState.errors.match_type.message}</p>
                  )}
                </div>

                {/* Max Players */}
                <div className="space-y-1.5">
                  <Label htmlFor="max_players">Max Players</Label>
                  <Input
                    id="max_players"
                    type="number"
                    min="1"
                    {...form.register("max_players", { valueAsNumber: true })}
                  />
                  {form.formState.errors.max_players && (
                    <p className="text-sm text-destructive">{form.formState.errors.max_players.message}</p>
                  )}
                </div>
              </div>

              {/* Rules */}
              <div className="space-y-1.5">
                <Label htmlFor="rules">Rules</Label>
                <Textarea
                  id="rules"
                  placeholder="Detailed match rules, restrictions, and guidelines..."
                  className="min-h-[100px]"
                  {...form.register("rules")}
                />
                {form.formState.errors.rules && (
                  <p className="text-sm text-destructive">{form.formState.errors.rules.message}</p>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                {/* Start Time */}
                <div className="space-y-1.5">
                  <Label htmlFor="start_time">Start Time</Label>
                  <Input
                    id="start_time"
                    type="datetime-local"
                    {...form.register("start_time")}
                  />
                  {form.formState.errors.start_time && (
                    <p className="text-sm text-destructive">{form.formState.errors.start_time.message}</p>
                  )}
                </div>

                {/* End Time */}
                <div className="space-y-1.5">
                  <Label htmlFor="end_time">End Time</Label>
                  <Input
                    id="end_time"
                    type="datetime-local"
                    {...form.register("end_time")}
                  />
                  {form.formState.errors.end_time && (
                    <p className="text-sm text-destructive">{form.formState.errors.end_time.message}</p>
                  )}
                </div>
              </div>

              {/* Join Status */}
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="join_status"
                  checked={form.watch("join_status")}
                  onChange={(e) => form.setValue("join_status", e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300"
                />
                <Label htmlFor="join_status" className="text-sm font-normal">
                  Allow Joining (match open for players)
                </Label>
              </div>

            </div>
            <CardFooter className="flex justify-end mt-2">
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Creating..." : "Create Match"}
              </Button>
            </CardFooter>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
