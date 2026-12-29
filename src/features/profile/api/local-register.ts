import { useAuth } from "@clerk/react"
import { useMutation, useQueryClient } from "@tanstack/react-query"

import {
  ProfileSchema,
  type Profile,
  type UpdateProfileInput,
} from "@/features/profile/dtos/profile"
import { apiRequest } from "@/lib/api-client"
import { ApiError } from "@/lib/api-error"
import type { SetMeResponse } from "@/features/profile/types/profile"
import z from "zod"

export type LocalRegisterInput = UpdateProfileInput & {
  email: string
  avatarUrl: string | null
}

export async function localRegister(
  submitData: LocalRegisterInput
): Promise<Profile> {
  const { user } = await apiRequest<SetMeResponse>("/api/users/register", {
    method: "PUT",
    body: submitData,
  })

  const result = ProfileSchema.safeParse(user)
  if (result.error) {
    throw new Error(z.prettifyError(result.error))
  }
  return result.data
}

export function useLocalRegisterMutation() {
  const { userId } = useAuth()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: localRegister,
    onSuccess: (profile) => {
      if (!userId) {
        throw new ApiError(401, "Missing session token")
      }

      queryClient.setQueryData(["me", userId], profile)
    },
  })
}
