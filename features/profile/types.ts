export type ProfileData = {
  id: string
  email: string
  name: string | null
  image: string | null
  username: string | null
  bio: string | null
  avatar_img: string | null
  banner_img: string | null
  createdAt: string | null
  coins: number | null
}

export type UpdateProfileInput = {
  username?: string | null
  bio?: string | null
  avatar_img?: string | null
  banner_img?: string | null
}
