import type { Profile } from "@/features/profile/dtos/profile"

export interface GetMeResponse {
  user: Profile | null
}
