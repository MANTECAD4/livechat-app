import { useClerk } from "@clerk/react"
import { useQueryClient } from "@tanstack/react-query"

export function useSignOut() {
  const queryClient = useQueryClient()
  const { signOut } = useClerk()

  return () => {
    queryClient.clear()
    return signOut({ redirectUrl: "/" })
  }
}
