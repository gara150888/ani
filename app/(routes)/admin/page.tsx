import db from "@/lib/db"
import { currentUser } from "@clerk/nextjs/server"
import { redirect } from "next/navigation"

import { getAdmins } from "@/features/admin/actions"
import AdminDashboard from "@/features/admin/components/AdminDashboard"

export default async function Page() {
  const user = await currentUser()
  const email = user?.emailAddresses[0]?.emailAddress
  const admin = await db.admin.findUnique({ where: { email } })

  if (!admin) redirect("/dashboard")

  const admins = await getAdmins()

  return (
    <div className="flex flex-1 flex-col">
      <AdminDashboard admins={admins} />
    </div>
  )
}
