import { SignUp } from "@clerk/react"

import { AuthCard } from "@/features/auth/components/auth-card"
import { clerkAuthAppearance } from "@/features/auth/utils/clerk-appearance"

export const SignUpPage = () => {
  return (
    <AuthCard mode="sign-up">
      <SignUp
        routing="path"
        path="/auth/sign-up"
        appearance={clerkAuthAppearance}
      />
    </AuthCard>
  )
}
