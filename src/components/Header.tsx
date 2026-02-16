import { Link } from '@tanstack/react-router'
import { useConvexAuth, useQuery } from 'convex/react'
import { useAuthActions } from '@convex-dev/auth/react'
import { api } from '../../convex/_generated/api'
import { useEffect, useRef, useState } from 'react'
import './Header.css'

function getInitials(name?: string | null, email?: string | null) {
  const source = (name || email || '').trim()
  if (!source) return 'U'

  if (name && name.trim()) {
    const parts = name.trim().split(/\s+/).slice(0, 2)
    return parts.map((p) => p[0]?.toUpperCase() || '').join('')
  }

  return source.slice(0, 2).toUpperCase()
}

export function HeaderBase() {
  const { isAuthenticated, isLoading } = useConvexAuth()
  const { signOut } = useAuthActions()
  const user = useQuery(api.auth.getUser)
  const authQuery = useQuery(api.auth.isAuthenticated)
  const loggedIn = authQuery === true || Boolean(user) || isAuthenticated
  const initials = getInitials(user?.name, user?.email)

  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onDocClick = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node
      if (menuRef.current && !menuRef.current.contains(target)) {
        setMenuOpen(false)
      }
    }

    document.addEventListener('mousedown', onDocClick)
    document.addEventListener('touchstart', onDocClick)
    return () => {
      document.removeEventListener('mousedown', onDocClick)
      document.removeEventListener('touchstart', onDocClick)
    }
  }, [])

  useEffect(() => {
    setMenuOpen(false)
  }, [loggedIn])

  return (
    <header className="header">
      <nav className="nav">
        <div className="nav-brand">
          <Link to="/">🎬 LetsWatch Party</Link>
        </div>

        {loggedIn && (
          <>
            <div className="nav-item">
              <Link to="/parties">Parties</Link>
            </div>

            <div className="nav-item">
              <Link to="/ballots">My Ballots</Link>
            </div>
          </>
        )}

        <div className="nav-auth">
          {isLoading ? (
            <span className="user-email">Checking session…</span>
          ) : loggedIn ? (
            <div className="menu-dropdown" ref={menuRef}>
              <button
                className="avatar-button"
                aria-label="Open user menu"
                onClick={() => setMenuOpen((v) => !v)}
                type="button"
              >
                {initials}
              </button>
              {menuOpen && (
                <div className="menu-panel">
                  <div className="menu-label">{user?.name || user?.email || 'Signed in'}</div>
                  <Link to="/profile" className="menu-item" onClick={() => setMenuOpen(false)}>
                    Profile
                  </Link>
                  <button
                    onClick={() => {
                      setMenuOpen(false)
                      signOut()
                    }}
                    className="menu-item menu-danger"
                    type="button"
                  >
                    Log out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="auth-split" ref={menuRef}>
              <Link to="/signIn" className="auth-main-btn">
                Sign In
              </Link>
              <div className="menu-dropdown">
                <button
                  className="auth-caret"
                  aria-label="Open auth menu"
                  type="button"
                  onClick={() => setMenuOpen((v) => !v)}
                >
                  ▾
                </button>
                {menuOpen && (
                  <div className="menu-panel">
                    <Link to="/signIn" className="menu-item" onClick={() => setMenuOpen(false)}>
                      Sign In
                    </Link>
                    <Link to="/signUp" className="menu-item" onClick={() => setMenuOpen(false)}>
                      Sign Up
                    </Link>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </nav>
    </header>
  )
}
