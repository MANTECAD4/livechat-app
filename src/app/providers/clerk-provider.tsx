import { ClerkProvider } from "@clerk/react"
import { shadcn } from "@clerk/ui/themes"
import { Outlet, useNavigate } from "react-router"

import { env } from "@/config/env"

export const AuthLayout = () => {
  const navigate = useNavigate()

  return (
    <ClerkProvider
      publishableKey={env.clerkPublishableKey}
      appearance={{ theme: shadcn, cssLayerName: "clerk" }}
      routerPush={(to) => navigate(to)}
      routerReplace={(to) => navigate(to, { replace: true })}
      signInUrl="/auth/sign-in"
      signUpUrl="/auth/sign-up"
      signInFallbackRedirectUrl="/"
      signUpFallbackRedirectUrl="/"
    >
      <Outlet />
    </ClerkProvider>
  )
}
