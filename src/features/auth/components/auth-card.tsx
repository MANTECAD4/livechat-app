import type { PropsWithChildren } from "react"

export const AuthCard = ({ children }: PropsWithChildren) => {
  return (
    <div className="flex min-h-screen items-center justify-center bg-ob-canvas p-7 max-[480px]:p-3.5">
      <div className="w-full max-w-110 rounded-[22px] border border-ob-card-border bg-ob-card p-7.5 text-ob-foreground shadow-ob max-[480px]:px-5.25 max-[480px]:py-6.25">
        <div
          aria-hidden="true"
          className="mb-5 flex size-10 items-center justify-center rounded-[14px] bg-ob-primary text-[19px] font-bold text-white"
        >
          c
        </div>
        {children}
      </div>
    </div>
  )
}
