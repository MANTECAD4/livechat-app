import { useState } from "react"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useSignOut } from "@/features/auth/hooks/use-sign-out"
import { ProfileAvatar } from "@/features/chat/components/profile-avatar"
import type { Profile } from "@/features/profile/dtos/profile"
import { cn } from "@/lib/utils"

type AccountMenuProps = {
  profile: Profile
  className?: string
}

export function AccountMenu({ profile, className }: AccountMenuProps) {
  const [open, setOpen] = useState(false)
  const signOut = useSignOut()

  const handleSignOut = () => {
    setOpen(false)
    void signOut()
  }

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger
        type="button"
        aria-label="Account menu"
        className={cn(
          "shrink-0 cursor-pointer rounded-full focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-home-teal focus-visible:outline-solid",
          className
        )}
      >
        <ProfileAvatar
          profile={profile}
          alt={profile.displayName}
          className="size-full rounded-full"
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        side="top"
        sideOffset={8}
        className="w-56 rounded-2xl border border-home-line bg-home-paper p-1.5 text-home-ink shadow-home ring-0"
      >
        <div className="px-2.5 py-2">
          <p className="truncate text-[13px] font-bold text-home-ink">
            {profile.displayName}
          </p>
          <p className="truncate text-[11px] text-home-muted">
            @{profile.username}
          </p>
        </div>
        <DropdownMenuSeparator className="bg-home-line" />
        <DropdownMenuItem
          onClick={handleSignOut}
          className="cursor-pointer rounded-lg px-2.5 py-2 text-[13px] font-semibold text-home-ink focus:bg-home-row-hover focus:text-home-ink focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-home-teal focus-visible:outline-solid"
        >
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
