import { Link } from '@tanstack/react-router'
import { useConvexAuth } from "convex/react"
import { useAuthActions } from "@convex-dev/auth/react"

export function HeaderAuthInner() {
  const { isAuthenticated, isLoading } = useConvexAuth()
  const { signOut } = useAuthActions()

  return (
    <div className="nav-auth">
      {!isLoading && (
        isAuthenticated ? (
          <div className="user-menu">
            <button
              onClick={() => signOut()}
              className="sign-out-btn"
            >
              Sign Out
            </button>
          </div>
        ) : (
          <div className="auth-links">
            <Link to="/sign-in" className="sign-in-link">Sign In</Link>
            <Link to="/sign-up" className="sign-up-link">Sign Up</Link>
          </div>
        )
      )}
    </div>
  )
}
