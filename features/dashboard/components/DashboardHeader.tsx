import { Button } from "@/components/ui/button"
import { RefreshCw, PlusCircle } from "lucide-react"

export default function DashboardHeader({ onRefresh }: { onRefresh: () => void }) {
    return (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
                <h1 className="text-3xl font-bold">Game Dashboard</h1>
                <p className="text-muted-foreground">
                    Manage and monitor your game library
                </p>
            </div>

            <div className="flex gap-2">
                <Button variant="outline" onClick={onRefresh}>
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Refresh
                </Button>
                <Button>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Add Game
                </Button>
            </div>
        </div>
    )
}