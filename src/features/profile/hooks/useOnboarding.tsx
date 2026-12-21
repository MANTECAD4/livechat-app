import { useUpdateMeMutation } from "@/features/profile/api/update-me"
import {
  normalizeDisplayName,
  UpdateProfileInputSchema,
  type UpdateProfileFormValues,
  type UpdateProfileInput,
} from "@/features/profile/dtos/profile"
import type { ProfileField } from "@/features/profile/types/profile"
import { ApiError } from "@/lib/api-error"
import { useUser } from "@clerk/react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"

const SAVE_ERROR_FALLBACK = "Could not save your profile. Please try again."

const PROFILE_FIELDS: ProfileField[] = ["displayName", "username"]
export const useOnboarding = () => {
  const { user } = useUser()
  const updateMeMutation = useUpdateMeMutation()

  const initialDisplayName = normalizeDisplayName(
    [user?.firstName, user?.lastName].filter(Boolean).join(" ")
  )

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<UpdateProfileFormValues, unknown, UpdateProfileInput>({
    resolver: zodResolver(UpdateProfileInputSchema),
    mode: "onSubmit",
    reValidateMode: "onSubmit",
    defaultValues: {
      displayName: initialDisplayName,
      username: "",
    },
  })

  const clearFieldErrors = (field: ProfileField) => {
    clearErrors(field)
    clearErrors("root")
  }

  const onSubmit = async (input: UpdateProfileInput) => {
    try {
      const email = user?.emailAddresses.at(0)?.toString()
      await updateMeMutation.mutateAsync({
        email: email!,
        ...input,
      })
    } catch (error) {
      console.log(error)
      if (error instanceof ApiError && error.errors) {
        const apiErrors = error.errors
        const fieldErrors = PROFILE_FIELDS.flatMap((field) => {
          const message = apiErrors[field]
          return message ? [{ field, message }] : []
        })

        if (fieldErrors.length > 0) {
          for (const { field, message } of fieldErrors) {
            setError(field, { type: "server", message })
          }
          return
        }
      }

      const message =
        error instanceof ApiError
          ? error.message || SAVE_ERROR_FALLBACK
          : SAVE_ERROR_FALLBACK

      setError("root.server", { message })
    }
  }
  return {
    register,
    clearFieldErrors,
    initialDisplayName,
    onSubmit,
    errors,
    handleSubmit,
    setValue,
    updateMeMutation,
  }
}
