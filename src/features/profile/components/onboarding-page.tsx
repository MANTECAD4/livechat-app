import { LoaderCircleIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useOnboarding } from "@/features/profile/hooks/use-onboarding"
import { getInitials } from "@/features/profile/utils/profile-form"

export const OnboardingPage = () => {
  const {
    register,
    clearFieldErrors,
    initialDisplayName,
    onSubmit,
    errors,
    handleSubmit,
    setValue,
    updateMeMutation,
    usernameAvailability,
  } = useOnboarding()

  const isUsernameTaken = usernameAvailability === "taken"
  const usernameDescribedBy =
    [
      errors.username ? "username-error" : null,
      usernameAvailability !== "idle" ? "username-status" : null,
    ]
      .filter(Boolean)
      .join(" ") || undefined
  const isSaveDisabled =
    updateMeMutation.isPending ||
    usernameAvailability === "checking" ||
    isUsernameTaken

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
              <p id="displayName-error" className="text-sm text-destructive">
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
              aria-invalid={Boolean(errors.username) || isUsernameTaken}
              aria-describedby={usernameDescribedBy}
              {...register("username", {
                onChange: (event) => {
                  const value = event.target.value.toLowerCase()

                  setValue("username", value, { shouldValidate: false })
                  clearFieldErrors("username")
                },
              })}
            />
            <div className="flex min-h-5 flex-col">
              {errors.username ? (
                <p id="username-error" className="text-sm text-destructive">
                  {errors.username.message}
                </p>
              ) : null}
              <div
                id="username-status"
                role="status"
                aria-live="polite"
                aria-atomic="true"
              >
                {usernameAvailability === "checking" ? (
                  <span className="flex h-5 items-center">
                    <LoaderCircleIcon
                      aria-hidden="true"
                      className="size-4 animate-spin text-muted-foreground"
                    />
                    <span className="sr-only">
                      Checking username availability
                    </span>
                  </span>
                ) : null}
                {usernameAvailability === "available" ? (
                  <p className="text-sm text-emerald-600 dark:text-emerald-400">
                    Username is available.
                  </p>
                ) : null}
                {usernameAvailability === "taken" ? (
                  <p className="text-sm text-destructive">
                    Username is already taken.
                  </p>
                ) : null}
                {usernameAvailability === "error" ? (
                  <p className="text-sm text-destructive">
                    Could not check username availability.
                  </p>
                ) : null}
              </div>
            </div>
          </div>
          {errors.root?.server ? (
            <p
              role="alert"
              className="text-sm whitespace-pre-line text-destructive"
            >
              {errors.root.server.message}
            </p>
          ) : null}
          <Button type="submit" disabled={isSaveDisabled}>
            {updateMeMutation.isPending ? "Saving…" : "Save profile"}
          </Button>
        </form>
      </div>
    </div>
  )
}
