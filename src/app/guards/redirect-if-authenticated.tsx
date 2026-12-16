import { useAuth } from "@clerk/react"
import { Navigate, Outlet, useSearchParams } from "react-router"

import { SessionLoading } from "@/app/guards/session-loading"

const resolveRedirectUrl = (value: string | null): string => {
  if (!value) {
    return "/"
  }

  try {
    const url = new URL(value, window.location.origin)
    if (url.origin !== window.location.origin) {
      return "/"
    }
    return url.pathname + url.search + url.hash
  } catch {
    return "/"
  }
}

export const RedirectIfAuthenticated = () => {
  const { isLoaded, isSignedIn } = useAuth()
  const [searchParams] = useSearchParams()

  if (!isLoaded) {
    return <SessionLoading />
  }

  if (isSignedIn) {
    return <Navigate replace to={resolveRedirectUrl(searchParams.get("redirect_url"))} />
  }

  return <Outlet />
}
