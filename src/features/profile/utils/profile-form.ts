export function getInitials(displayName: string): string {
  const normalized = displayName.trim().replace(/\s+/g, " ")

  if (!normalized) {
    return "?"
  }

  return normalized
    .split(" ")
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("")
}
