import { useAuth } from "@clerk/react"
import { useQuery } from "@tanstack/react-query"

import type { Profile } from "@/features/profile/types/profile"
import { apiRequest } from "@/lib/api-client"
import { ApiError } from "@/lib/api-error"

export const meQueryKey = (userId: string | null | undefined) => [
  "me",
  userId,
]

export function fetchMe(token: string): Promise<Profile | null> {
  return apiRequest<Profile | null>("/api/users/me", { token })
}

export function useMeQuery() {
  const { userId, getToken } = useAuth()

  return useQuery({
    queryKey: meQueryKey(userId),
    enabled: Boolean(userId),
    queryFn: async () => {
      const token = await getToken()

      if (!token) {
        throw new ApiError(401, "Missing session token")
      }

      return fetchMe(token)
    },
  })
}
