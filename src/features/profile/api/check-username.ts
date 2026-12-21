import { useQuery } from "@tanstack/react-query"

import {
  CheckUsernameResponseSchema,
  isValidUsername,
  type CheckUsernameResponse,
} from "@/features/profile/dtos/profile"
import { apiRequest } from "@/lib/api-client"

export async function checkUsername(username: string): Promise<boolean> {
  const response = await apiRequest<CheckUsernameResponse>(
    "/api/users/check-username",
    {
      method: "POST",
      body: { username },
    }
  )

  return CheckUsernameResponseSchema.parse(response).isAvailable
}

export const usernameAvailabilityQueryKey = (username: string) =>
  ["username-availability", username] as const

export function useUsernameAvailabilityQuery(username: string) {
  return useQuery({
    queryKey: usernameAvailabilityQueryKey(username),
    queryFn: () => checkUsername(username),
    enabled: isValidUsername(username),
    retry: false,
    staleTime: 0,
    gcTime: 0,
    refetchOnWindowFocus: false,
  })
}
