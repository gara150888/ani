'use server'

import { getGames } from "@/features/games/actions" // agar already bana hua hai to reuse karo

export async function fetchGamesAction() {
    try {
        const res: any = await getGames()
        return res
    } catch (error) {
        return { success: false, games: [] }
    }
}