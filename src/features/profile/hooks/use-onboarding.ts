import { useUsernameAvailabilityQuery } from "@/features/profile/api/check-username"
import { useLocalRegisterMutation } from "@/features/profile/api/local-register"
import {
  isValidUsername,
  normalizeDisplayName,
  normalizeUsername,
  UpdateProfileInputSchema,
  type UpdateProfileFormValues,
  type UpdateProfileInput,
} from "@/features/profile/dtos/profile"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import type { ProfileField } from "@/features/profile/types/profile"
import { ApiError } from "@/lib/api-error"
import { useUser } from "@clerk/react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, useWatch } from "react-hook-form"

const SAVE_ERROR_FALLBACK = "Could not save your profile. Please try again."
const USERNAME_CHECK_DEBOUNCE_MS = 500

type UsernameAvailability =
  "idle" | "checking" | "available" | "taken" | "error"

export const useOnboarding = () => {
  const { user } = useUser()
  const updateMeMutation = useLocalRegisterMutation()

  const initialDisplayName = normalizeDisplayName(
    [user?.firstName, user?.lastName].filter(Boolean).join(" ")
  )

  const {
    register,
    handleSubmit,
    control,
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

  const usernameValue = useWatch({
    control,
    name: "username",
    defaultValue: "",
  })
  const normalizedUsername = normalizeUsername(usernameValue)
  const isUsernameValid = isValidUsername(normalizedUsername)
  const debouncedUsername = useDebouncedValue(
    normalizedUsername,
    USERNAME_CHECK_DEBOUNCE_MS
  )
  const usernameCheckQuery = useUsernameAvailabilityQuery(debouncedUsername)

  const isCurrentCheckActive =
    isUsernameValid && debouncedUsername === normalizedUsername
  const isCurrentCheckSettled =
    isCurrentCheckActive &&
    !usernameCheckQuery.isFetching &&
    (usernameCheckQuery.isSuccess || usernameCheckQuery.isError)

  let usernameAvailability: UsernameAvailability = "idle"
  if (isUsernameValid) {
    if (!isCurrentCheckSettled) {
      usernameAvailability = "checking"
    } else if (usernameCheckQuery.isError) {
      usernameAvailability = "error"
    } else {
      usernameAvailability = usernameCheckQuery.data ? "available" : "taken"
    }
  }

  const onSubmit = async (input: UpdateProfileInput) => {
    if (
      input.username !== normalizedUsername ||
      (usernameAvailability !== "available" && usernameAvailability !== "error")
    ) {
      return
    }

    try {
      const email = user?.emailAddresses.at(0)?.toString()
      await updateMeMutation.mutateAsync({
        email: email!,
        ...input,
      })
    } catch (error) {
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
    avatarUrl: user && user.hasImage ? user.imageUrl : null,
    onSubmit,
    errors,
    handleSubmit,
    setValue,
    updateMeMutation,
    usernameAvailability,
  }
}
