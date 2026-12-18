import { useUser } from "@clerk/react"

import { Button } from "@/components/ui/button"
import { useSignOut } from "@/features/auth/hooks/use-sign-out"

export const HomePage = () => {
  const { user } = useUser()
  const signOut = useSignOut()

  if (!user) {
    return null
  }

  return (
    <div className="flex flex-col items-start gap-2 p-4">
      <p>{user.primaryEmailAddress?.emailAddress}</p>
      <Button onClick={() => void signOut()}>Sign out</Button>
    </div>
  )
}
