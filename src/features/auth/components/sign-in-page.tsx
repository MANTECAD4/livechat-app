import { SignIn } from "@clerk/react"

import { AuthShell } from "@/features/auth/components/auth-shell"
import { clerkAuthAppearance } from "@/features/auth/utils/clerk-appearance"

export const SignInPage = () => {
  return (
    <AuthShell mode="sign-in">
      <SignIn
        routing="path"
        path="/auth/sign-in"
        appearance={clerkAuthAppearance}
      />
    </AuthShell>
  )
}
