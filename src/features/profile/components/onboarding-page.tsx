import { zodResolver } from "@hookform/resolvers/zod"
import { useUser } from "@clerk/react"
import { useForm } from "react-hook-form"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useUpdateMeMutation } from "@/features/profile/api/update-me"
import {
  normalizeDisplayName,
  UpdateProfileInputSchema,
  type UpdateProfileFormValues,
  type UpdateProfileInput,
} from "@/features/profile/dtos/profile"
import { getInitials } from "@/features/profile/utils/profile-form"
import { ApiError } from "@/lib/api-error"

const SAVE_ERROR_FALLBACK =
  "Could not save your profile. Please try again."

export const OnboardingPage = () => {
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

  const clearFieldErrors = (field: "displayName" | "username") => {
    clearErrors(field)
    clearErrors("root")
  }

  const onSubmit = async (input: UpdateProfileInput) => {
    try {
      await updateMeMutation.mutateAsync(input)
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.message || SAVE_ERROR_FALLBACK
          : SAVE_ERROR_FALLBACK

      setError("root.server", { message })
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4">
      <div className="flex w-full max-w-sm flex-col gap-6">
        <h1 className="text-center text-xl font-semibold">
          Complete your profile
        </h1>
        <div className="mx-auto flex size-20 items-center justify-center rounded-full bg-muted text-2xl font-medium text-muted-foreground">
          {getInitials(initialDisplayName)}
        </div>
        <form
          noValidate
          className="flex flex-col gap-4"
          onSubmit={handleSubmit(onSubmit)}
        >
          <div className="flex flex-col gap-2">
            <Label htmlFor="displayName">Display name</Label>
            <Input
              id="displayName"
              autoComplete="name"
              aria-invalid={Boolean(errors.displayName)}
              aria-describedby={
                errors.displayName ? "displayName-error" : undefined
              }
              {...register("displayName", {
                onChange: () => clearFieldErrors("displayName"),
              })}
            />
            {errors.displayName ? (
              <p
                id="displayName-error"
                className="text-sm text-destructive"
              >
                {errors.displayName.message}
              </p>
            ) : null}
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="username">Username</Label>
            <Input
              id="username"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              aria-invalid={Boolean(errors.username)}
              aria-describedby={
                errors.username ? "username-error" : undefined
              }
              {...register("username", {
                onChange: (event) => {
                  const value = event.target.value.toLowerCase()

                  setValue("username", value, { shouldValidate: false })
                  clearFieldErrors("username")
                },
              })}
            />
            {errors.username ? (
              <p id="username-error" className="text-sm text-destructive">
                {errors.username.message}
              </p>
            ) : null}
          </div>
          {errors.root?.server ? (
            <p role="alert" className="text-sm text-destructive">
              {errors.root.server.message}
            </p>
          ) : null}
          <Button type="submit" disabled={updateMeMutation.isPending}>
            {updateMeMutation.isPending ? "Saving…" : "Save profile"}
          </Button>
        </form>
      </div>
    </div>
  )
}
