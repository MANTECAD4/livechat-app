export const AVATAR_MAX_BYTES = 5 * 1024 * 1024

export const AVATAR_MIME_TYPES = ["image/jpeg", "image/png"] as const

export function validateAvatarFile(file: File): string | null {
  const isAllowedType = AVATAR_MIME_TYPES.some((type) => type === file.type)

  if (!isAllowedType) {
    return "Choose a JPG or PNG image."
  }

  if (file.size > AVATAR_MAX_BYTES) {
    return "Choose an image smaller than 5 MB."
  }

  return null
}
