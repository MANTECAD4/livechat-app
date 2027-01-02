import type { Profile } from "@/features/profile/dtos/profile"
import { getInitials } from "@/features/chat/utils/profile"
import { cn } from "@/lib/utils"

type ProfileAvatarProps = {
  profile: Profile
  className?: string
  alt?: string
}

export function ProfileAvatar({ profile, className, alt }: ProfileAvatarProps) {
  if (profile.avatarUrl !== null) {
    return (
      <img
        src={profile.avatarUrl}
        alt={alt ?? ""}
        className={cn("rounded-full object-cover", className)}
      />
    )
  }

  return (
    <span
      className={cn(
        "inline-flex items-center justify-center rounded-full bg-home-avatar font-bold text-white",
        className
      )}
    >
      {getInitials(profile.displayName)}
    </span>
  )
}
