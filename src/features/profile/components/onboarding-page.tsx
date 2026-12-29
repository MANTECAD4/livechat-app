import { LoaderCircleIcon, UserRound, XIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useOnboarding } from "@/features/profile/hooks/use-onboarding"
import { getInitials } from "@/features/profile/utils/profile-form"

const inputClassName =
  "h-11 rounded-[11px] border-ob-field-border bg-ob-field px-[13px] text-[13px] text-ob-foreground placeholder:text-ob-placeholder focus-visible:border-ob-focus focus-visible:ring-ob-focus-ring md:text-[13px] dark:bg-ob-field"
const labelClassName =
  "mb-[7px] text-[11px] leading-none font-bold text-ob-label"

export const OnboardingPage = () => {
  const {
    register,
    clearFieldErrors,
    initialDisplayName,
    avatarUrl,
    previewUrl,
    avatarStatus,
    avatarFileError,
    selectAvatarFile,
    removeAvatar,
    onSubmit,
    errors,
    handleSubmit,
    setValue,
    updateMeMutation,
    usernameAvailability,
  } = useOnboarding()

  const avatarInitials = getInitials(initialDisplayName)
  const avatarImageUrl = previewUrl ?? avatarUrl
  const isAvatarBusy = avatarStatus !== "idle"
  const avatarDescribedBy = [
    "avatar-help",
    avatarFileError ? "avatar-error" : null,
  ]
    .filter(Boolean)
    .join(" ")
  const isUsernameTaken = usernameAvailability === "taken"
  const usernameDescribedBy = [
    "username-hint",
    errors.username ? "username-error" : null,
    usernameAvailability !== "idle" ? "username-status" : null,
  ]
    .filter(Boolean)
    .join(" ")
  const isSaveDisabled =
    updateMeMutation.isPending ||
    avatarStatus !== "idle" ||
    usernameAvailability === "checking" ||
    isUsernameTaken

  return (
    <div className="flex min-h-screen items-center justify-center bg-ob-canvas p-7 max-[480px]:p-3.5">
      <div className="w-full max-w-[440px] rounded-[22px] border border-ob-card-border bg-ob-card p-[30px] text-ob-foreground shadow-ob max-[480px]:px-[21px] max-[480px]:py-[25px]">
        <div
          aria-hidden="true"
          className="mb-[19px] flex size-[42px] items-center justify-center rounded-[14px] bg-ob-primary text-[19px] font-bold text-white"
        >
          c
        </div>
        <h1 className="mb-[7px] text-[24px] font-bold tracking-[-0.6px] text-ob-foreground">
          Make yourself at home.
        </h1>
        <p className="mb-[23px] text-[13px] leading-[1.55] text-ob-muted">
          Create your profile to start conversations with your people.
        </p>
        <form
          noValidate
          className="flex flex-col"
          onSubmit={handleSubmit(onSubmit)}
        >
          <div className="mb-4">
            <Label htmlFor="displayName" className={labelClassName}>
              Your name
            </Label>
            <Input
              id="displayName"
              autoComplete="name"
              placeholder="e.g. Jamie Parker"
              aria-invalid={Boolean(errors.displayName)}
              aria-describedby={
                errors.displayName ? "displayName-error" : undefined
              }
              className={inputClassName}
              {...register("displayName", {
                onChange: () => clearFieldErrors("displayName"),
              })}
            />
            {errors.displayName ? (
              <p
                id="displayName-error"
                className="mt-[4px] text-[11px] text-destructive"
              >
                {errors.displayName.message}
              </p>
            ) : null}
          </div>
          <div className="mb-4">
            <Label htmlFor="username" className={labelClassName}>
              Username
            </Label>
            <div className="relative">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-[13px] left-[13px] text-[13px] text-ob-hint"
              >
                @
              </span>
              <Input
                id="username"
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                placeholder="jamieparker"
                aria-invalid={Boolean(errors.username) || isUsernameTaken}
                aria-describedby={usernameDescribedBy}
                className={`${inputClassName} pl-[29px]`}
                {...register("username", {
                  onChange: (event) => {
                    const value = event.target.value.toLowerCase()

                    setValue("username", value, { shouldValidate: false })
                    clearFieldErrors("username")
                  },
                })}
              />
            </div>
            <p id="username-hint" className="mt-[4px] text-[10px] text-ob-hint">
              Your unique handle. Letters, numbers, and underscores.
            </p>
            <div className="mt-[4px] flex min-h-5 flex-col">
              {errors.username ? (
                <p id="username-error" className="text-[11px] text-destructive">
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
                      className="size-3.5 animate-spin text-ob-muted"
                    />
                    <span className="sr-only">
                      Checking username availability
                    </span>
                  </span>
                ) : null}
                {usernameAvailability === "available" ? (
                  <p className="text-[11px] text-emerald-600 dark:text-emerald-400">
                    Username is available.
                  </p>
                ) : null}
                {usernameAvailability === "taken" ? (
                  <p className="text-[11px] text-destructive">
                    Username is already taken.
                  </p>
                ) : null}
                {usernameAvailability === "error" ? (
                  <p className="text-[11px] text-destructive">
                    Could not check username availability.
                  </p>
                ) : null}
              </div>
            </div>
          </div>
          <div className="mb-[19px] flex items-center gap-[13px]">
            <div className="relative shrink-0">
              <div className="relative flex size-13.5 items-center justify-center overflow-hidden rounded-full border border-ob-field-border bg-ob-avatar-bg text-ob-avatar-foreground">
                {avatarImageUrl !== null ? (
                  <img
                    src={avatarImageUrl}
                    alt="Profile picture preview"
                    className="size-full object-cover"
                  />
                ) : avatarInitials ? (
                  <span className="text-lg font-bold">{avatarInitials}</span>
                ) : (
                  <UserRound aria-hidden="true" className="size-6" />
                )}
                {isAvatarBusy ? (
                  <div className="absolute inset-0 flex items-center justify-center bg-ob-card/70">
                    <LoaderCircleIcon
                      aria-hidden="true"
                      className="size-5 animate-spin text-ob-focus"
                    />
                    <span role="status" aria-live="polite" className="sr-only">
                      {avatarStatus === "uploading"
                        ? "Uploading profile picture"
                        : "Removing profile picture"}
                    </span>
                  </div>
                ) : null}
              </div>
              {avatarUrl !== null ? (
                <button
                  type="button"
                  aria-label="Remove profile picture"
                  title="Remove profile picture"
                  disabled={isAvatarBusy}
                  onClick={removeAvatar}
                  className="absolute -top-1 -right-1 flex size-6 cursor-pointer items-center justify-center rounded-full border-2 border-ob-card bg-ob-primary text-white transition-colors hover:bg-ob-primary-hover focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-ob-focus focus-visible:outline-solid disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <XIcon aria-hidden="true" className="size-3" />
                </button>
              ) : null}
            </div>
            <div className="text-[11px] leading-[1.5] text-ob-muted">
              <input
                id="avatar-input"
                type="file"
                accept="image/jpeg,image/png"
                className="peer sr-only"
                disabled={isAvatarBusy}
                aria-invalid={Boolean(avatarFileError)}
                aria-describedby={avatarDescribedBy}
                onChange={(event) => {
                  const file = event.currentTarget.files?.[0]

                  event.currentTarget.value = ""

                  if (file) {
                    selectAvatarFile(file)
                  }
                }}
              />
              <label
                htmlFor="avatar-input"
                className="inline-block cursor-pointer font-bold text-ob-focus peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ob-focus peer-focus-visible:outline-solid peer-disabled:cursor-not-allowed peer-disabled:opacity-60"
              >
                {avatarUrl === null && previewUrl === null
                  ? "Add a profile picture (optional)"
                  : "Change profile picture"}
              </label>
              <p id="avatar-help">JPG or PNG, up to 5 MB</p>
            </div>
          </div>
          {avatarFileError ? (
            <p
              id="avatar-error"
              className="mt-[4px] text-[11px] text-destructive"
            >
              {avatarFileError}
            </p>
          ) : null}
          <p
            role="alert"
            className="mb-2 min-h-[17px] text-[11px] whitespace-pre-line text-destructive"
          >
            {errors.root?.server?.message}
          </p>
          <Button
            type="submit"
            disabled={isSaveDisabled}
            className="h-[46px] w-full rounded-[12px] bg-ob-primary text-[13px] font-bold text-white transition-colors hover:bg-ob-primary-hover focus-visible:border-transparent focus-visible:ring-0 focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-ob-focus focus-visible:outline-solid disabled:pointer-events-auto disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-ob-primary"
          >
            {updateMeMutation.isPending ? "Saving…" : "Submit"}
          </Button>
          <p className="mt-[13px] text-center text-[10px] leading-[1.5] text-ob-muted">
            Your username helps friends find you.
          </p>
        </form>
      </div>
    </div>
  )
}
