import { cn } from "@/lib/utils"

export const PingULogo = ({ className }: { className?: string }) => {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 font-semibold leading-none tracking-[-0.02em]",
        className
      )}
    >
      <svg
        viewBox="0 0 190 220"
        aria-hidden="true"
        className="h-[1.25em] w-auto shrink-0"
      >
        <path
          fill="currentColor"
          d="M1 96A94 94 0 1 1 72.41 187.24L39.5 218H1ZM39 96V166.5L64.31 142.84A56 56 0 1 0 39 96Z"
        />
        <circle cx="95" cy="96" r="18.5" fill="var(--dot, currentColor)" />
      </svg>
      <span className="leading-none">Ping-u</span>
    </span>
  )
}
