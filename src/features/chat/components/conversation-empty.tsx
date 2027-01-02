import {
  ChevronLeft,
  Hash,
  MessageCircle,
  MoreVertical,
  Phone,
  Search,
} from "lucide-react"

type ConversationEmptyProps = {
  onBack: () => void
}

const headerActionClassName =
  "grid size-9 shrink-0 place-items-center rounded-[11px] border border-home-line bg-home-paper text-home-action disabled:cursor-default"

export function ConversationEmpty({ onBack }: ConversationEmptyProps) {
  return (
    <main className="flex min-h-0 min-w-0 flex-1 flex-col bg-home-paper">
      <header className="flex h-[76px] shrink-0 items-center justify-between border-b border-home-line px-[26px] max-[650px]:px-[15px]">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            aria-label="Back to conversations"
            onClick={onBack}
            className={`${headerActionClassName} hidden focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-home-teal focus-visible:outline-solid max-[650px]:grid`}
          >
            <ChevronLeft aria-hidden="true" className="size-[19px]" />
          </button>
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-home-teal-light text-home-teal">
            <Hash aria-hidden="true" className="size-[19px]" />
          </span>
          <div className="min-w-0">
            <h2 className="mb-1 text-[14px] leading-none font-bold text-home-ink">
              General
            </h2>
            <p className="flex items-center gap-[6px] text-[11px] leading-none text-home-teal">
              <span
                aria-hidden="true"
                className="size-[6px] shrink-0 rounded-full bg-home-presence"
              />
              All members
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            aria-label="Start call"
            disabled
            className={headerActionClassName}
          >
            <Phone aria-hidden="true" className="size-[19px]" />
          </button>
          <button
            type="button"
            aria-label="Search in conversation"
            disabled
            className={`${headerActionClassName} max-[650px]:hidden`}
          >
            <Search aria-hidden="true" className="size-[19px]" />
          </button>
          <button
            type="button"
            aria-label="More options"
            disabled
            className={headerActionClassName}
          >
            <MoreVertical aria-hidden="true" className="size-[19px]" />
          </button>
        </div>
      </header>
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center overflow-auto px-6 text-center">
        <div className="grid size-14 place-items-center rounded-2xl bg-home-teal-light text-home-teal">
          <MessageCircle aria-hidden="true" className="size-6" />
        </div>
        <h2 className="mt-4 text-[15px] font-bold text-home-ink">
          No messages yet
        </h2>
        <p className="mt-1.5 max-w-[260px] text-center text-[12px] text-home-muted">
          Be the first to start the conversation in General.
        </p>
      </div>
    </main>
  )
}
