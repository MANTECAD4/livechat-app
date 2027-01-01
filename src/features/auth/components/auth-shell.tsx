import type { PropsWithChildren } from "react"
import { ArrowRight } from "lucide-react"
import { Link, useLocation } from "react-router"

import { AuthCard } from "@/features/auth/components/auth-card"
import { PingULogo } from "@/features/auth/components/ping-u-logo"
import {
  prepareAuthTransition,
  supportsViewTransitions,
  type AuthMode,
} from "@/features/auth/utils/auth-route"

export type { AuthMode }

type Props = PropsWithChildren<{ mode: AuthMode }>

export const AuthShell = ({ mode, children }: Props) => {
  const location = useLocation()
  const alternate =
    mode === "sign-in"
      ? { label: "Create account", to: "/auth/sign-up" }
      : { label: "Sign in", to: "/auth/sign-in" }

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-auth-bg px-4 py-4 lg:px-14 lg:py-0">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(var(--auth-dot)_1px,transparent_1px)] [background-size:24px_24px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-[180px] -right-[160px] size-[720px]"
      >
        <div className="absolute inset-0 rounded-full border border-auth-ring" />
        <div className="absolute inset-[16%] rounded-full border border-auth-ring" />
        <div className="absolute inset-[32%] rounded-full border border-auth-ring" />
      </div>

      <header className="relative z-10 hidden items-center justify-between py-8 lg:flex">
        <PingULogo className="text-[22px] text-auth-on-bg [--dot:var(--auth-bg)]" />
        <Link
          to={{
            pathname: alternate.to,
            search: location.search,
            hash: location.hash,
          }}
          viewTransition={supportsViewTransitions()}
          onClick={() => prepareAuthTransition(location.pathname, alternate.to)}
          className="auth-switch inline-flex h-10 items-center gap-2 rounded-full bg-auth-ink px-5 text-[13px] font-semibold text-white transition-colors outline-none hover:bg-auth-ink-hover focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-auth-on-bg focus-visible:outline-solid"
        >
          {alternate.label}
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </header>

      <div className="relative z-10 grid flex-1 grid-cols-1 content-center items-center gap-3 lg:grid-cols-[minmax(0,1fr)_430px] lg:gap-14">
        <section className="hidden flex-col lg:flex">
          <p className="text-[clamp(56px,7.5vw,112px)] leading-[0.95] font-bold tracking-[-0.045em]">
            <span className="block text-auth-on-bg">Your people,</span>
            <span className="block text-auth-ink">one ping away.</span>
          </p>
          <p className="mt-8 text-[15px] text-auth-on-bg-soft">
            Messages and groups in one app.
          </p>
          <p className="mt-1 text-[13px] font-semibold text-auth-on-bg">
            Fast, direct, and quiet.
          </p>
          <div
            aria-hidden="true"
            className="mt-12 flex flex-wrap items-center gap-3"
          >
            <span className="-rotate-3 rounded-xl rounded-bl-xs bg-auth-card px-4 py-2.5 text-[13px] font-semibold text-auth-ink shadow-sm">
              Did the package arrive?
            </span>
            <span className="rotate-2 rounded-xl rounded-br-xs bg-auth-ink px-4 py-2.5 text-[13px] font-semibold text-white">
              Just now. Ping.
            </span>
            <span className="dots-container flex items-center gap-1 rounded-full bg-auth-bubble-bg px-3.5 py-3">
              <span
                className="bouncer-dot size-1.5 rounded-full bg-auth-bubble-dot"
                style={{}}
              />
              <span
                className="bouncer-dot size-1.5 rounded-full bg-auth-bubble-dot"
                style={{ animationDelay: "200ms" }}
              />
              <span
                className="bouncer-dot size-1.5 rounded-full bg-auth-bubble-dot"
                style={{ animationDelay: "400ms" }}
              />
            </span>
          </div>
        </section>

        <div className="flex flex-col items-center gap-3 lg:items-stretch">
          <AuthCard mode={mode}>{children}</AuthCard>
          <p className="text-center text-[11px] text-auth-on-bg-faint lg:text-right">
            © 2026 Ping-u
          </p>
        </div>
      </div>
    </div>
  )
}
