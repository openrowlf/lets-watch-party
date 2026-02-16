import { type ReactNode } from "react"
import { ConvexProvider } from "convex/react"
import { convex } from "../convex"

export function ConvexAuthProvider({ children }: { children: ReactNode }) {
  return (
    <ConvexProvider client={convex}>
      {children}
    </ConvexProvider>
  )
}
