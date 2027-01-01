import { Spinner } from "@/components/ui/spinner"

export const SessionLoading = () => {
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <Spinner className="size-12 stroke-ob-primary" />
    </div>
  )
}
