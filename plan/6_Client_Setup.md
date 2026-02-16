# 6_Client_Setup.md

## Update Client Config

Update `src/auth.ts`:

```typescript
import { convexClient } from "@convex-dev/better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  plugins: [convexClient()],
});
```

## Update Root Layout

Modify `src/routes/__root.tsx`:

```typescript
import { ConvexBetterAuthProvider } from "@convex-dev/better-auth/react";
import { ConvexProvider } from "convex/react";
import { authClient } from "../auth";
import { convex } from "../convex";

// In RootDocument:
<ConvexProvider client={convex}>
  <ConvexBetterAuthProvider client={convex} authClient={authClient}>
    <Header />
    {children}
  </ConvexBetterAuthProvider>
</ConvexProvider>
```

## Usage in Components

```typescript
import { signIn, signOut, useSession, useUser } from "better-auth/react";

// Sign in with GitHub
await signIn.social({
  provider: "github",
  callbackURL: "/",
});

// Sign out
await signOut();

// Session (reactive)
const { data: session } = useSession();

// User (reactive)
const { data: user } = useUser();
```
