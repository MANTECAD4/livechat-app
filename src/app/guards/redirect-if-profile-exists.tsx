import { Navigate, Outlet } from "react-router"

import { SessionLoading } from "@/app/guards/session-loading"
import { useMeQuery } from "@/features/profile/api/get-me"
import { ProfileLoadError } from "@/features/profile/components/profile-load-error"

export const RedirectIfProfileExists = () => {
  const { data, isPending, isError, refetch } = useMeQuery()

  console.log({ data })
  if (isPending) {
    return <SessionLoading />
  }

  if (isError) {
    return <ProfileLoadError onRetry={() => void refetch()} />
  }

  if (data) {
    return <Navigate replace to="/" />
  }

  return <Outlet />
}
