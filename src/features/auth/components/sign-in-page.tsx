import { SignIn } from "@clerk/react"

import { AuthCard } from "@/features/auth/components/auth-card"
import { clerkAuthAppearance } from "@/features/auth/utils/clerk-appearance"

export const SignInPage = () => {
  return (
    <AuthCard>
      <SignIn
        routing="path"
        path="/auth/sign-in"
        appearance={clerkAuthAppearance}
      />
    </AuthCard>
  )
}
