import { RedirectIfAuthenticated } from "@/app/guards/redirect-if-authenticated"
import { RedirectIfProfileExists } from "@/app/guards/redirect-if-profile-exists"
import { RequireAuth } from "@/app/guards/require-auth"
import { RequireProfile } from "@/app/guards/require-profile"
import { AuthLayout } from "@/app/layouts/auth-layout"
import { HomePage } from "@/features/auth/components/home-page"
import { SignInPage } from "@/features/auth/components/sign-in-page"
import { SignUpPage } from "@/features/auth/components/sign-up-page"
import { OnboardingPage } from "@/features/profile/components/onboarding-page"
import { createBrowserRouter, Navigate } from "react-router"

export const router = createBrowserRouter([
  {
    Component: RequireAuth,
    children: [
      {
        Component: RequireProfile,
        children: [
          {
            index: true,
            Component: HomePage,
          },
        ],
      },
      {
        path: "onboarding",
        Component: RedirectIfProfileExists,
        children: [
          {
            index: true,
            Component: OnboardingPage,
          },
        ],
      },
    ],
  },
  {
    Component: RedirectIfAuthenticated,
    children: [
      {
        path: "/auth",
        Component: AuthLayout,
        children: [
          {
            path: "sign-in/*",
            Component: SignInPage,
          },
          {
            path: "sign-up/*",
            Component: SignUpPage,
          },
          {
            path: "*",
            element: <Navigate to="/auth/sign-in" />,
          },
        ],
      },
    ],
  },
])
