import { Hash, Plus, Search } from "lucide-react"

import { AccountMenu } from "@/features/chat/components/account-menu"
import type { Profile } from "@/features/profile/dtos/profile"
import { cn } from "@/lib/utils"

type ConversationSidebarProps = {
  profile: Profile
  onOpenGeneral: () => void
  generalSelected: boolean
}

const filterClassName =
  "rounded-[18px] px-3 py-[7px] text-xs font-semibold whitespace-nowrap disabled:cursor-default"

export function ConversationSidebar({
  profile,
  onOpenGeneral,
  generalSelected,
}: ConversationSidebarProps) {
  return (
    <aside className="flex min-h-0 w-[320px] shrink-0 flex-col border-r border-home-line bg-home-paper max-[850px]:w-[285px] max-[650px]:w-full max-[650px]:border-r-0">
      <div className="shrink-0 px-[22px] pt-[26px] pb-[14px] max-[650px]:pt-5">
        <div className="mb-[22px] flex items-center justify-between">
          <h1 className="text-[22px] leading-none font-extrabold tracking-[-0.6px] text-home-ink">
            Messages
          </h1>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="New message"
              disabled
              className="grid size-9 shrink-0 place-items-center rounded-[11px] border border-home-line bg-home-paper text-home-ink disabled:cursor-default"
            >
              <Plus aria-hidden="true" className="size-[19px]" />
            </button>
            <div className="hidden max-[650px]:block">
              <AccountMenu profile={profile} className="size-8 text-[11px]" />
            </div>
          </div>
        </div>
        <div className="flex h-[42px] items-center gap-[9px] rounded-[11px] bg-home-soft px-3 text-home-muted">
          <Search aria-hidden="true" className="size-[19px] shrink-0" />
          <input
            type="text"
            placeholder="Search conversations"
            aria-label="Search conversations"
            disabled
            className="w-full min-w-0 border-0 bg-transparent p-0 text-[13px] font-medium text-home-ink outline-none placeholder:text-home-muted disabled:cursor-default"
          />
        </div>
      </div>
      <div className="flex shrink-0 gap-[7px] px-[22px] pt-[7px] pb-[14px]">
        <button
          type="button"
          disabled
          className={`${filterClassName} bg-home-teal-light text-home-teal`}
        >
          All
        </button>
        <button
          type="button"
          disabled
          className={`${filterClassName} text-home-filter`}
        >
          People
        </button>
        <button
          type="button"
          disabled
          className={`${filterClassName} text-home-filter`}
        >
          Groups
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-auto px-[10px] pb-3">
        <button
          type="button"
          onClick={onOpenGeneral}
          aria-pressed={generalSelected}
          className={cn(
            "flex w-full items-center gap-3 rounded-[13px] px-3 py-[13px] text-left transition-colors hover:bg-home-row-hover focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-home-teal focus-visible:outline-solid",
            generalSelected && "bg-home-row-selected"
          )}
        >
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-home-teal-light text-home-teal">
            <Hash aria-hidden="true" className="size-[19px]" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="mb-[5px] block text-[13px] leading-normal font-bold text-home-ink">
              General
            </span>
            <span className="block text-[11.5px] leading-normal text-home-muted">
              No messages yet
            </span>
          </span>
        </button>
      </div>
    </aside>
  )
}
