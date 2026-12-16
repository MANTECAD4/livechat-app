import { AuthLayout } from "@/app/providers/clerk-provider"
import { SignInPage } from "@/features/auth/components/sign-in-page"
import { SignUpPage } from "@/features/auth/components/sign-up-page"
import { createBrowserRouter, Navigate } from "react-router"

const HomePage = () => <div>Home</div>
export const router = createBrowserRouter([
  {
    index: true,
    Component: HomePage,
  },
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
])
