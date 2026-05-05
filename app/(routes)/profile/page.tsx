import { Suspense } from "react"
import ProfilePage from "@/features/profile/components/ProfilePage"

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading profile...</div>}>
      <ProfilePage />
    </Suspense>
  )
} 