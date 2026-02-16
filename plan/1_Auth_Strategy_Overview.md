# 1_Auth_Strategy_Overview.md

## Current State
- `better-auth` ^1.4.18 installed
- `@convex-dev/auth` ^0.0.90 installed (old package, needs replacement)
- TanStack Start frontend
- Convex for all backend

## Correct Architecture: Better Auth on Convex

```
┌─────────────────────────────────────────────────────────┐
│                   Convex Backend                         │
│  ┌─────────────────────────────────────────────────────┐│
│  │  Better Auth Component (runs on Convex)             ││
│  │  - Auth logic in Convex functions                  ││
│  │  - Users/sessions in Convex tables                 ││
│  │  - API routes via Convex HTTP router              ││
│  └─────────────────────────────────────────────────────┘│
│                          ↑                              │
│  HTTP Router           auth.api                          │
│  (convex/http.ts)           ↓                           │
└─────────────────────────────────────────────────────────┘
                              │
                              ↓
┌─────────────────────────────────────────────────────────┐
│                   TanStack Start Frontend               │
│  ┌─────────────────────────────────────────────────────┐│
│  │  authClient (better-auth/react)                     ││
│  │  - convexClient() plugin                           ││
│  │  - Talks to Convex backend                         ││
│  └─────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────┘
```

## Key Points
1. Better Auth runs **on Convex**, not on TanStack server
2. Use `@convex-dev/better-auth` (NOT `@convex-dev/auth`)
3. Env vars set via `npx convex env set`
4. Auth handler via Convex HTTP router
5. Client uses `convexClient()` plugin
