import { useUser } from "better-auth/react"
import { useQuery } from "convex/react"
import { api } from "../../convex/_generated/api"
import { type ReactNode } from "react"

export function Authenticated({ children }: { children: ReactNode }) {
  const { data: user } = useUser()

  if (!user) {
    return (
      <div className="container mx-auto py-16 text-center">
        <h2 className="text-xl font-bold mb-4">Please sign in</h2>
        <p className="text-muted-foreground mb-6">You need to be signed in to access this page.</p>
      </div>
    )
  }

  return <>{children}</>
}

export function getCurrentUser() {
  return useQuery(api.auth.getCurrentUser)
}
