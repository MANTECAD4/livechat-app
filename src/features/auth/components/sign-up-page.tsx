import { SignUp } from "@clerk/react"

import { AuthCard } from "@/features/auth/components/auth-card"

export const SignUpPage = () => {
  return (
    <AuthCard>
      <SignUp routing="path" path="/auth/sign-up" />
    </AuthCard>
  )
}
