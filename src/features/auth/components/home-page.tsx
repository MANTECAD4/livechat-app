import { useClerk, useUser } from "@clerk/react"
import { Link } from "react-router"

import { Button } from "@/components/ui/button"

export const HomePage = () => {
  const { isLoaded, isSignedIn, user } = useUser()
  const { signOut } = useClerk()

  if (!isLoaded) {
    return <div className="p-4">Loading session…</div>
  }

  if (!isSignedIn) {
    return (
      <div className="flex flex-col items-start gap-2 p-4">
        <p>You are not signed in.</p>
        <Link to="/auth/sign-in">Sign in</Link>
      </div>
    )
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
