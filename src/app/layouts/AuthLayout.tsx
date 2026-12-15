import { Outlet } from "react-router"

export const AuthLayout = () => {
  return (
    <div className="p-4">
      <Outlet />
    </div>
  )
}
