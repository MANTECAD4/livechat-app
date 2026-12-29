import { useUser } from "@clerk/react"

import { Button } from "@/components/ui/button"
import { useSignOut } from "@/features/auth/hooks/use-sign-out"
import { useState } from "react"

export const HomePage = () => {
  const { user } = useUser()
  const signOut = useSignOut()
  const [ws, setWs] = useState<WebSocket | null>(null)

  if (!user) {
    return null
  }

  const createWs = async () => {
    const ws = new WebSocket("http://localhost:4101")

    ws.addEventListener("message", ({ data }) => {
      console.log({ message: JSON.parse(data) })
    })
    setWs(ws)
  }

  const sendMsg = () => {
    if (!ws) throw new Error("Missing ws")
    ws.send(
      JSON.stringify({
        type: "GET_ALL_USERS",
        payload: { id: "fad2e9cc-2fea-4202-857f-ebd49144f905" },
      })
    )
  }

  return (
    <div className="flex flex-col items-start gap-2 p-4">
      <p>{user.primaryEmailAddress?.emailAddress}</p>
      <Button onClick={() => void signOut()}>Sign out</Button>
      <Button onClick={createWs}>Create ws</Button>
      <Button onClick={sendMsg}>Send msg</Button>
    </div>
  )
}
