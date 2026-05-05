import { Loader } from "lucide-react"
import { Suspense } from "react"
import EditProfilePage from "@/features/profile/components/EditProfilePage"

export default function Page() {
    return (
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center">
            <Loader className="animate-spin" />
        </div>}>
            <EditProfilePage />
        </Suspense>
    )
}
