import { SignUp } from "@clerk/react"

import { clerkAuthAppearance } from "@/features/auth/utils/clerk-appearance"

export const SignUpPage = () => {
  return (
    <SignUp
      routing="path"
      path="/auth/sign-up"
      appearance={clerkAuthAppearance}
    />
  )
}
