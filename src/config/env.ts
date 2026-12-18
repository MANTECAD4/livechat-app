const clerkPublishableKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY
const apiUrl = import.meta.env.VITE_API_URL

if (!clerkPublishableKey) {
  throw new Error("Missing VITE_CLERK_PUBLISHABLE_KEY in .env")
}

if (!apiUrl) {
  throw new Error("Missing VITE_API_URL in .env")
}

export const env = {
  clerkPublishableKey,
  apiUrl: apiUrl.replace(/\/+$/, ""),
}
