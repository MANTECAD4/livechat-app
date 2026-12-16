import { SignUp } from "@clerk/react"

export const SignUpPage = () => {
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <SignUp routing="path" path="/auth/sign-up" />
    </div>
  )
}
