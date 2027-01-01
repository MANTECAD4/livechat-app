import { SignIn } from "@clerk/react"

import { clerkAuthAppearance } from "@/features/auth/utils/clerk-appearance"

export const SignInPage = () => {
  return (
    <SignIn
      routing="path"
      path="/auth/sign-in"
      appearance={clerkAuthAppearance}
    />
  )
}
