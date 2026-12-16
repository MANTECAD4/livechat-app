import { useAuth } from "@clerk/react"
import {
  createSearchParams,
  Navigate,
  Outlet,
  useLocation,
} from "react-router"

import { SessionLoading } from "@/app/guards/session-loading"

export const RequireAuth = () => {
  const { isLoaded, isSignedIn } = useAuth()
  const location = useLocation()

  if (!isLoaded) {
    return <SessionLoading />
  }

  if (!isSignedIn) {
    const params = createSearchParams({
      redirect_url: location.pathname + location.search + location.hash,
    })
    return <Navigate replace to={`/auth/sign-in?${params}`} />
  }

  return <Outlet />
}
