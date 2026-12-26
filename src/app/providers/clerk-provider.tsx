import type { PropsWithChildren } from "react"
import { ClerkProvider } from "@clerk/react"
import { shadcn } from "@clerk/ui/themes"

import { router } from "@/app/router"
import { env } from "@/config/env"
import { clerkAuthLocalization } from "@/features/auth/utils/clerk-localization"

export const ClerkAuthProvider = ({ children }: PropsWithChildren) => {
  return (
    <ClerkProvider
      publishableKey={env.clerkPublishableKey}
      appearance={{ theme: shadcn, cssLayerName: "clerk" }}
      routerPush={(to) => router.navigate(to)}
      routerReplace={(to) => router.navigate(to, { replace: true })}
      signInUrl="/auth/sign-in"
      signUpUrl="/auth/sign-up"
      signInFallbackRedirectUrl="/"
      signUpFallbackRedirectUrl="/"
      localization={clerkAuthLocalization}
    >
      {children}
    </ClerkProvider>
  )
}
