import { SignIn } from "@clerk/react"

import { AuthCard } from "@/features/auth/components/auth-card"

export const SignInPage = () => {
  return (
    <AuthCard>
      <SignIn routing="path" path="/auth/sign-in" />
    </AuthCard>
  )
}
