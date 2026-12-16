import { RedirectIfAuthenticated } from "@/app/guards/redirect-if-authenticated"
import { RequireAuth } from "@/app/guards/require-auth"
import { AuthLayout } from "@/app/layouts/auth-layout"
import { HomePage } from "@/features/auth/components/home-page"
import { SignInPage } from "@/features/auth/components/sign-in-page"
import { SignUpPage } from "@/features/auth/components/sign-up-page"
import { createBrowserRouter, Navigate } from "react-router"

export const router = createBrowserRouter([
  {
    Component: RequireAuth,
    children: [
      {
        index: true,
        Component: HomePage,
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
