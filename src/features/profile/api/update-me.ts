import { useAuth } from "@clerk/react"
import { useMutation, useQueryClient } from "@tanstack/react-query"

import { meQueryKey } from "@/features/profile/api/get-me"
import {
  ProfileSchema,
  type Profile,
  type UpdateProfileInput,
} from "@/features/profile/dtos/profile"
import { apiRequest } from "@/lib/api-client"
import { ApiError } from "@/lib/api-error"

export async function updateMe(input: UpdateProfileInput): Promise<Profile> {
  const response = await apiRequest<Profile>("/api/users/me", {
    method: "PUT",
    body: input,
  })

  return ProfileSchema.parse(response)
}

export function useUpdateMeMutation() {
  const { userId } = useAuth()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: updateMe,
    onSuccess: (profile) => {
      if (!userId) {
        throw new ApiError(401, "Missing session token")
      }

      queryClient.setQueryData(meQueryKey(userId), profile)
    },
  })
}
