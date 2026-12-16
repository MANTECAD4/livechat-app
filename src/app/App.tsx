import { RouterProvider } from "react-router/dom"
import { ThemeProvider } from "@/components/theme-provider.tsx"

import { router } from "@/app/router"
import { ClerkAuthProvider } from "@/app/providers/clerk-provider"

export function App() {
  return (
    <ThemeProvider>
      <ClerkAuthProvider>
        <RouterProvider router={router} />
      </ClerkAuthProvider>
    </ThemeProvider>
  )
}

export default App
