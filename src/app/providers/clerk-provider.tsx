import type { PropsWithChildren } from "react"
import { ClerkProvider } from "@clerk/react"
import { shadcn } from "@clerk/ui/themes"

import { router } from "@/app/router"
import { env } from "@/config/env"
import { clerkAuthLocalization } from "@/features/auth/utils/clerk-localization"
import { prepareAuthTransition } from "@/features/auth/utils/auth-route"

export const ClerkAuthProvider = ({ children }: PropsWithChildren) => {
  return (
    <ClerkProvider
      publishableKey={env.clerkPublishableKey}
      appearance={{ theme: shadcn, cssLayerName: "clerk" }}
      routerPush={(to) => {
        const targetPathname = new URL(to, window.location.href).pathname
        const animate = prepareAuthTransition(
          router.state.location.pathname,
          targetPathname
        )
        router.navigate(to, { viewTransition: animate })
      }}
      routerReplace={(to) => {
        const targetPathname = new URL(to, window.location.href).pathname
        const animate = prepareAuthTransition(
          router.state.location.pathname,
          targetPathname
        )
        router.navigate(to, { replace: true, viewTransition: animate })
      }}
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
