import { useClerk, useUser } from "@clerk/react"

import { Button } from "@/components/ui/button"

export const HomePage = () => {
  const { user } = useUser()
  const { signOut } = useClerk()

  if (!user) {
    return null
  }

  return (
    <div className="flex flex-col items-start gap-2 p-4">
      <p>{user.primaryEmailAddress?.emailAddress}</p>
      <Button onClick={() => void signOut({ redirectUrl: "/" })}>
        Sign out
      </Button>
    </div>
  )
}
