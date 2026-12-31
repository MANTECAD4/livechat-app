import { SignUp } from "@clerk/react"

import { AuthShell } from "@/features/auth/components/auth-shell"
import { clerkAuthAppearance } from "@/features/auth/utils/clerk-appearance"

export const SignUpPage = () => {
  return (
    <AuthShell mode="sign-up">
      <SignUp
        routing="path"
        path="/auth/sign-up"
        appearance={clerkAuthAppearance}
      />
    </AuthShell>
  )
}
