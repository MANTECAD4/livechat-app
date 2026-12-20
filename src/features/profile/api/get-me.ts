import { useAuth } from "@clerk/react"
import { useQuery } from "@tanstack/react-query"

import { ProfileSchema, type Profile } from "@/features/profile/dtos/profile"
import type { GetMeResponse } from "@/features/profile/types/profile"
import { apiRequest } from "@/lib/api-client"

export const meQueryKey = (userId: string | null | undefined) => [
  "me",
  userId,
]

export async function fetchMe(): Promise<Profile | null> {
  const response = await apiRequest<GetMeResponse>("/api/users/me")

  return response.user === null ? null : ProfileSchema.parse(response.user)
}

export function useMeQuery() {
  const { userId } = useAuth()

  return useQuery({
    queryKey: meQueryKey(userId),
    enabled: Boolean(userId),
    queryFn: fetchMe,
  })
}
