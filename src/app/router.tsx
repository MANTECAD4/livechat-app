import { AuthLayout } from "@/app/providers/clerk-provider"
import { SignUpPage } from "@/features/auth/components/sign-up-page"
import { createBrowserRouter, Navigate } from "react-router"

const HomePage = () => <div>Home</div>
const LoginPage = () => <div>Login page</div>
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
        path: "login",
        Component: LoginPage,
      },
      {
        path: "sign-up/*",
        Component: SignUpPage,
      },
      {
        path: "*",
        element: <Navigate to="/auth/login" />,
      },
    ],
  },
])
