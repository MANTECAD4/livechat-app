import { Outlet, useLocation } from "react-router"

import { AuthShell } from "@/features/auth/components/auth-shell"
import { getAuthMode } from "@/features/auth/utils/auth-route"

export const AuthLayout = () => {
  const { pathname } = useLocation()
  const mode = getAuthMode(pathname)

  if (!mode) return <Outlet />

  return (
    <AuthShell mode={mode}>
      <Outlet />
    </AuthShell>
  )
}
