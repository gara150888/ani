import { currentUser } from "@clerk/nextjs/server"
import { redirect } from "next/navigation"

import db from "@/lib/db"
import CreateGameForm from "@/features/admin/components/CreateGameForm"

export default async function Page() {
    const user = await currentUser()
    const email = user?.emailAddresses[0]?.emailAddress
    const admin = await db.admin.findUnique({ where: { email } })

    if (!admin) {
        redirect("/dashboard")
    }

    return <CreateGameForm />
}
