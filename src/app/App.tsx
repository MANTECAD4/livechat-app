import { RouterProvider } from "react-router/dom"
import { ThemeProvider } from "@/components/theme-provider.tsx"

import { router } from "@/app/router"
import { ClerkAuthProvider } from "@/app/providers/clerk-provider"
import { QueryProvider } from "@/app/providers/query-provider"

export function App() {
  return (
    <ThemeProvider>
      <QueryProvider>
        <ClerkAuthProvider>
          <RouterProvider router={router} />
        </ClerkAuthProvider>
      </QueryProvider>
    </ThemeProvider>
  )
}

export default App
