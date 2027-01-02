import { getInitials as getSharedInitials } from "@/lib/get-initials"

export function getInitials(displayName: string): string {
  return getSharedInitials(displayName, "?")
}
