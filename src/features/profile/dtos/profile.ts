import { z } from "zod"

export const ProfileSchema = z.object({
  id: z.string(),
  displayName: z.string(),
  username: z.string(),
  avatarUrl: z.string().nullable(),
})

export type Profile = z.infer<typeof ProfileSchema>

export const normalizeDisplayName = (value: string) =>
  value.trim().replace(/\s+/g, " ")

const usernamePattern = /^[a-z0-9_]{3,20}$/

export const normalizeUsername = (value: string) => value.trim().toLowerCase()

export const isValidUsername = (value: string) =>
  usernamePattern.test(normalizeUsername(value))

export const UpdateProfileInputSchema = z.object({
  displayName: z
    .string()
    .transform(normalizeDisplayName)
    .pipe(
      z.string().superRefine((value, ctx) => {
        if (value.length === 0) {
          ctx.addIssue({
            code: "custom",
            message: "Display name is required.",
          })
          return
        }

        if (value.length < 2 || value.length > 50) {
          ctx.addIssue({
            code: "custom",
            message: "Display name must be between 2 and 50 characters.",
          })
        }
      })
    ),
  username: z
    .string()
    .transform(normalizeUsername)
    .pipe(
      z.string().superRefine((value, ctx) => {
        if (value.length === 0) {
          ctx.addIssue({
            code: "custom",
            message: "Username is required.",
          })
          return
        }

        if (!isValidUsername(value)) {
          ctx.addIssue({
            code: "custom",
            message:
              "Username must be 3-20 characters and use only lowercase letters, numbers, and underscores.",
          })
        }
      })
    ),
})

export type UpdateProfileFormValues = z.input<typeof UpdateProfileInputSchema>
export type UpdateProfileInput = z.infer<typeof UpdateProfileInputSchema>

export const CheckUsernameResponseSchema = z.object({
  isAvailable: z.boolean(),
})

export type CheckUsernameResponse = z.infer<typeof CheckUsernameResponseSchema>
