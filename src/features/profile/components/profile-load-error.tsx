import { Button } from "@/components/ui/button"
import { useSignOut } from "@/features/auth/hooks/use-sign-out"

type ProfileLoadErrorProps = {
  onRetry: () => void
}

export function ProfileLoadError({ onRetry }: ProfileLoadErrorProps) {
  const signOut = useSignOut()

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-4 text-center">
      <p>Could not load your profile.</p>
      <div className="flex gap-2">
        <Button onClick={() => onRetry()}>Retry</Button>
        <Button variant="outline" onClick={() => void signOut()}>
          Sign out
        </Button>
      </div>
    </div>
  )
}
