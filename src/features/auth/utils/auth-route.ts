export type AuthMode = "sign-in" | "sign-up"

type AuthTransitionDirection = "forward" | "backward"

const isPathWithin = (pathname: string, base: string) =>
  pathname === base || pathname.startsWith(`${base}/`)

export const getAuthMode = (pathname: string): AuthMode | null => {
  if (isPathWithin(pathname, "/auth/sign-in")) return "sign-in"
  if (isPathWithin(pathname, "/auth/sign-up")) return "sign-up"
  return null
}

export const getAuthTransitionDirection = (
  fromPathname: string,
  toPathname: string
): AuthTransitionDirection | null => {
  const fromMode = getAuthMode(fromPathname)
  const toMode = getAuthMode(toPathname)
  if (!fromMode || !toMode || fromMode === toMode) return null
  return fromMode === "sign-in" ? "forward" : "backward"
}

export const supportsViewTransitions = (): boolean =>
  typeof document !== "undefined" &&
  typeof document.startViewTransition === "function"

export const prepareAuthTransition = (
  fromPathname: string,
  toPathname: string
): boolean => {
  const direction = getAuthTransitionDirection(fromPathname, toPathname)
  if (!direction || !supportsViewTransitions()) {
    delete document.documentElement.dataset.authTransition
    return false
  }
  document.documentElement.dataset.authTransition = direction
  return true
}
