import { Navigate, Outlet } from "react-router"

import { SessionLoading } from "@/app/guards/session-loading"
import { useMeQuery } from "@/features/profile/api/get-me"
import { ProfileLoadError } from "@/features/profile/components/profile-load-error"

/**
 * Redirects to /onboarding if local user is null (it's registered in clerk, but not in system DB)
 * @returns
 */
export const RequireProfile = () => {
  const { data, isPending, isError, refetch } = useMeQuery()

  if (isPending) {
    return <SessionLoading />
  }

  if (isError) {
    return <ProfileLoadError onRetry={() => void refetch()} />
  }

  if (data === null) {
    return <Navigate replace to="/onboarding" />
  }

  return <Outlet />
}
