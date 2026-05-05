'use client'

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { toast } from "sonner"
import { Trophy, ArrowLeft, Loader2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"

import { createChallenge } from "@/features/challenges/actions"

const MATCH_TYPES = ["SOLO", "DUO", "SQUAD"] as const

const formSchema = z.object({
  gameId: z.string().optional().nullable(),
  customGameName: z.string().optional().nullable(),
  match_type: z.enum(MATCH_TYPES),
  isPrivate: z.boolean(),
  password: z.string()
    .optional()
    .nullable()
    .refine(
      (val) => !val || val.trim().length >= 4,
      { message: "Password must be at least 4 characters" }
    ),
  entry_fee: z.number().min(0),
  prize_pool: z.number().min(0),
  room_id: z.string().optional().nullable(),
  room_pass: z.string().optional().nullable(),
}).refine(
  (data) => !!data.gameId || !!data.customGameName,
  {
    message: "Select a game or enter a custom game name",
    path: ["gameId"],
  }
).refine(
  (data) => !data.isPrivate || !!data.password?.trim(),
  {
    message: "Password is required for private challenges",
    path: ["password"],
  }
)

type FormValues = z.infer<typeof formSchema>

interface GameOption {
  id: string
  game_name: string
  game_mode_type: string
}

export default function CreateChallengePage() {
  const router = useRouter()
  const [games, setGames] = useState<GameOption[]>([])
  const [loadingGames, setLoadingGames] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      gameId: null,
      customGameName: "",
      match_type: "SOLO",
      isPrivate: false,
      password: "",
      entry_fee: 0,
      prize_pool: 0,
      room_id: "",
      room_pass: "",
    },
  })

  const isPrivate = form.watch("isPrivate")
  const selectedGameId = form.watch("gameId")

  useEffect(() => {
    async function fetchGames() {
      try {
        const res = await fetch("/api/games")
        const json = await res.json()
        if (json.success) {
          setGames(json.games || [])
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
    if (isSubmitting) return
    setIsSubmitting(true)

    try {
      const payload = {
        ...values,
        gameId: values.gameId || undefined,
        customGameName: values.customGameName || undefined,
        password: values.isPrivate ? (values.password?.trim() || null) : null,
        room_id: values.room_id?.trim() || null,
        room_pass: values.room_pass?.trim() || null,
      }

      const result = await createChallenge(payload)

      if (result.success) {
        toast.success("Challenge created successfully!")
        router.push("/dashboard")
      } else {
        toast.error(result.message || "Failed to create challenge")
      }
    } catch (error) {
      console.error("Create challenge error:", error)
      toast.error("Something went wrong")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="flex items-center justify-center flex-1 flex-col p-4">
      <div className="my-2 flex flex-start w-full max-w-2xl">
        <Button variant="outline" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
      </div>

      <Card className="mx-auto w-full max-w-2xl">
        <CardHeader>
          <div className="flex items-center gap-2 text-primary">
            <Trophy className="h-5 w-5" />
            <CardTitle>Create Challenge</CardTitle>
          </div>
          <CardDescription>
            Set up a new gaming challenge. Teams will be created automatically based on match type.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">

            {/* Game Selection */}
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="gameId">Select Game</Label>
                {loadingGames ? (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Loading games...
                  </div>
                ) : (
                  <Controller
                    control={form.control}
                    name="gameId"
                    render={({ field }) => (
                      <Select
                        value={field.value || "custom"}
                        onValueChange={(value) => {
                          field.onChange(value === "custom" ? null : value)
                          form.setValue("customGameName", null)
                        }}
                      >
                        <SelectTrigger id="gameId">
                          <SelectValue placeholder="Choose a game" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="custom">
                            <span className="text-muted-foreground">Custom / Other</span>
                          </SelectItem>
                          {games.map((game) => (
                            <SelectItem key={game.id} value={game.id}>
                              {game.game_name}{" "}
                              <span className="ml-1 text-xs text-muted-foreground">
                                ({game.game_mode_type})
                              </span>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                )}
                {form.formState.errors.gameId && (
                  <p className="text-sm text-destructive">
                    {form.formState.errors.gameId.message}
                  </p>
                )}
                {form.formState.errors.root && (
                  <p className="text-sm text-destructive">
                    {form.formState.errors.root.message}
                  </p>
                )}
              </div>

              {!selectedGameId && (
                <div className="space-y-1.5">
                  <Label htmlFor="customGameName">Custom Game Name</Label>
                  <Input
                    id="customGameName"
                    placeholder="e.g. Uno Cards, Ludo King"
                    {...form.register("customGameName")}
                  />
                  <p className="text-xs text-muted-foreground">
                    Enter the name of your custom game if not in the list above
                  </p>
                  {form.formState.errors.customGameName && (
                    <p className="text-sm text-destructive">
                      {form.formState.errors.customGameName.message}
                    </p>
                  )}
                </div>
              )}
            </div>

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
                      <SelectValue placeholder="Select match type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="SOLO">
                        Solo — 1 player per team
                      </SelectItem>
                      <SelectItem value="DUO">
                        Duo — 2 players per team
                      </SelectItem>
                      <SelectItem value="SQUAD">
                        Squad — 4 players per team
                      </SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
              <p className="text-xs text-muted-foreground">
                Determines team size and number of teams (Solo=1, Duo=2 teams, Squad=4 teams)
              </p>
              {form.formState.errors.match_type && (
                <p className="text-sm text-destructive">
                  {form.formState.errors.match_type.message}
                </p>
              )}
            </div>

            {/* Entry Fee & Prize Pool */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="entry_fee">Entry Fee (Coins)</Label>
                <Input
                  id="entry_fee"
                  type="number"
                  min="0"
                  step="1"
                  {...form.register("entry_fee", { valueAsNumber: true })}
                />
                <p className="text-xs text-muted-foreground">
                  Coins each player must pay to join
                </p>
                {form.formState.errors.entry_fee && (
                  <p className="text-sm text-destructive">
                    {form.formState.errors.entry_fee.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="prize_pool">Prize Pool (Coins)</Label>
                <Input
                  id="prize_pool"
                  type="number"
                  min="0"
                  step="1"
                  {...form.register("prize_pool", { valueAsNumber: true })}
                />
                <p className="text-xs text-muted-foreground">
                  Total prize distributed to winners
                </p>
                {form.formState.errors.prize_pool && (
                  <p className="text-sm text-destructive">
                    {form.formState.errors.prize_pool.message}
                  </p>
                )}
              </div>
            </div>

            <Separator />

            {/* Privacy Settings */}
            <div className="space-y-4">
              <div className="flex items-center justify-between rounded-lg border p-4">
                <div className="space-y-0.5">
                  <Label htmlFor="isPrivate" className="text-base">Private Challenge</Label>
                  <p className="text-sm text-muted-foreground">
                    Restrict access to invited players only
                  </p>
                </div>
                <Switch
                  id="isPrivate"
                  checked={form.watch("isPrivate")}
                  onCheckedChange={(checked) => form.setValue("isPrivate", checked)}
                />
              </div>

              {isPrivate && (
                <div className="space-y-1.5">
                  <Label htmlFor="password">Challenge Password</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="Enter password for players to join"
                    {...form.register("password")}
                  />
                  <p className="text-xs text-muted-foreground">
                    Players will need this password to join
                  </p>
                  {form.formState.errors.password && (
                    <p className="text-sm text-destructive">
                      {form.formState.errors.password.message}
                    </p>
                  )}
                </div>
              )}
            </div>

            <Separator />

            {/* Room Credentials */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium">Room Credentials (Optional)</h3>

              <div className="space-y-1.5">
                <Label htmlFor="room_id">Room ID</Label>
                <Input
                  id="room_id"
                  placeholder="Room ID from your game"
                  {...form.register("room_id")}
                />
                <p className="text-xs text-muted-foreground">
                  The room ID where players will gather
                </p>
                {form.formState.errors.room_id && (
                  <p className="text-sm text-destructive">
                    {form.formState.errors.room_id.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="room_pass">Room Password</Label>
                <Input
                  id="room_pass"
                  type="password"
                  placeholder="Room password (if different from challenge password)"
                  {...form.register("room_pass")}
                />
                <p className="text-xs text-muted-foreground">
                  Optional separate password for the game room
                </p>
                {form.formState.errors.room_pass && (
                  <p className="text-sm text-destructive">
                    {form.formState.errors.room_pass.message}
                  </p>
                )}
              </div>
            </div>

            <CardFooter className="flex justify-end gap-2 px-0">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.back()}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
              >
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Create Challenge
              </Button>
            </CardFooter>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
