import type { Profile } from "@/features/profile/dtos/profile"

export interface GetMeResponse {
  user: Profile | null
}
export interface SetMeResponse {
  message: string
  user: Profile
}

export type ProfileField = "displayName" | "username"
