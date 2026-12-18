import { useAuth } from "@clerk/react"
import { useQuery } from "@tanstack/react-query"

import { ProfileSchema, type Profile } from "@/features/profile/dtos/profile"
import type { GetMeResponse } from "@/features/profile/types/profile"
import { apiRequest } from "@/lib/api-client"
import { ApiError } from "@/lib/api-error"

export const meQueryKey = (userId: string | null | undefined) => [
  "me",
  userId,
]

export async function fetchMe(token: string): Promise<Profile | null> {
  const response = await apiRequest<GetMeResponse>("/api/users/me", { token })

  return response.user === null ? null : ProfileSchema.parse(response.user)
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
