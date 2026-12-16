import { SignIn } from "@clerk/react"

export const SignInPage = () => {
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <SignIn routing="path" path="/auth/sign-in" />
    </div>
  )
}
