import { getMyJoinedMatches } from "@/features/matches/actions"
import JoinedPage from "@/features/joined/components/JoinedPage"

export default async function Page() {
  const data = await getMyJoinedMatches()

  return <JoinedPage data={data as any} />
}
