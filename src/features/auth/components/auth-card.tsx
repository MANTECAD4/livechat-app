import type { PropsWithChildren } from "react"

import { PingULogo } from "@/features/auth/components/ping-u-logo"
import type { AuthMode } from "@/features/auth/utils/auth-route"

type Props = PropsWithChildren<{ mode: AuthMode }>

export const AuthCard = ({ mode, children }: Props) => {
  return (
    <div className="auth-card min-h-[731px] min-[395px]:min-h-[698px] min-[432px]:min-h-[678px] min-[480px]:min-h-[694px] w-full max-w-[430px] rounded-[28px] border border-auth-card-border bg-auth-card p-8 text-auth-foreground shadow-auth max-[480px]:px-5 max-[480px]:py-6">
      <div className="mb-6 flex items-center justify-between gap-4">
        <PingULogo className="text-[17px] text-auth-ink [--dot:var(--auth-ink)] [&>svg]:text-auth-primary" />
        <span className="rounded-full bg-auth-pill-bg px-3 py-1.5 text-[11px] font-semibold text-auth-pill-text">
          {mode === "sign-in" ? "Sign in" : "Create account"}
        </span>
      </div>
      {children}
    </div>
  )
}
