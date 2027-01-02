import { MessageCircle, Settings, Users } from "lucide-react"

import { PingULogo } from "@/features/auth/components/ping-u-logo"
import { AccountMenu } from "@/features/chat/components/account-menu"
import type { Profile } from "@/features/profile/dtos/profile"

type Props = {
  profile: Profile
}

const railButtonClassName =
  "grid size-10 shrink-0 place-items-center rounded-xl disabled:cursor-default"

export function AppRail({ profile }: Props) {
  return (
    <nav
      aria-label="Main navigation"
      className="flex w-[72px] shrink-0 flex-col items-center gap-[18px] border-r border-home-line bg-home-rail py-[22px] max-[850px]:w-[60px] max-[650px]:hidden"
    >
      <div
        role="img"
        aria-label="Ping-u"
        className="mb-5 grid size-[38px] shrink-0 place-items-center rounded-[13px]"
      >
        <PingULogo className="[--dot:var(--home-teal)] [&>span]:hidden [&>svg]:size-7 [&>svg]:text-home-teal" />
      </div>
      <button
        type="button"
        aria-label="Chats"
        disabled
        className={`${railButtonClassName} bg-home-teal-light text-home-teal`}
      >
        <MessageCircle aria-hidden="true" className="size-[19px]" />
      </button>
      <button
        type="button"
        aria-label="Contacts"
        disabled
        className={`${railButtonClassName} text-home-muted`}
      >
        <Users aria-hidden="true" className="size-[19px]" />
      </button>
      <div className="flex-1" aria-hidden="true" />
      <button
        type="button"
        aria-label="Settings"
        disabled
        className={`${railButtonClassName} text-home-muted`}
      >
        <Settings aria-hidden="true" className="size-[19px]" />
      </button>
      <AccountMenu profile={profile} className="size-9 text-xs" />
    </nav>
  )
}
