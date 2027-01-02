import { MessageCircle } from "lucide-react"

export function AppEmpty() {
  return (
    <main className="flex min-h-0 min-w-0 flex-1 flex-col bg-home-paper">
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center overflow-auto px-6 text-center">
        <div className="grid size-14 place-items-center rounded-2xl bg-home-teal-light text-home-teal">
          <MessageCircle aria-hidden="true" className="size-6" />
        </div>
        <h2 className="mt-4 text-[15px] font-bold text-home-ink">
          Welcome to Ping-u
        </h2>
        <p className="mt-1.5 max-w-[260px] text-center text-[12px] text-home-muted">
          Select a conversation to start messaging.
        </p>
      </div>
    </main>
  )
}
