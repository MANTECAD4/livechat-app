import { useUser } from "@clerk/react"
import { Link } from "react-router"

export const HomePage = () => {
  const { isLoaded, isSignedIn, user } = useUser()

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
    </div>
  )
}
