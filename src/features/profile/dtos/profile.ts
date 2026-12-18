import { z } from "zod"

export const ProfileSchema = z.object({
  id: z.string(),
  displayName: z.string(),
  username: z.string(),
  avatarUrl: z.string().nullable(),
})

export type Profile = z.infer<typeof ProfileSchema>
