import { useState } from "react"

import { AppEmpty } from "@/features/chat/components/app-empty"
import { AppRail } from "@/features/chat/components/app-rail"
import { ConversationEmpty } from "@/features/chat/components/conversation-empty"
import { ConversationSidebar } from "@/features/chat/components/conversation-sidebar"
import { useMeQuery } from "@/features/profile/api/get-me"
import { cn } from "@/lib/utils"

export function HomePage() {
  const { data: profile } = useMeQuery()
  const [showChat, setShowChat] = useState(false)

  if (!profile) {
    return null
  }

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-home-paper">
      <AppRail profile={profile} />
      <div className={cn("contents", showChat && "max-[650px]:hidden")}>
        <ConversationSidebar
          profile={profile}
          onOpenGeneral={() => setShowChat(true)}
          generalSelected={showChat}
        />
      </div>
      <div className={cn("contents", !showChat && "max-[650px]:hidden")}>
        {showChat ? (
          <ConversationEmpty onBack={() => setShowChat(false)} />
        ) : (
          <AppEmpty />
        )}
      </div>
    </div>
  )
}
