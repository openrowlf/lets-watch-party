# 9_Protected_Routes.md

## Client-Side Protection

```tsx
import { useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { Navigate } from "@tanstack/react-router";

export const Route = createFileRoute("/parties")({
  component: Parties,
});

function Parties() {
  const user = useQuery(api.auth.getCurrentUser);

  if (user === undefined) return <div>Loading...</div>;
  if (user === null) return <Navigate to="/sign-in" />;

  return <div>Parties for {user.name}</div>;
}
```

## Routes to Protect
- `/parties`
- `/party/:partyId`
- `/ballots`

## Public Routes
- `/`
- `/sign-in`
- `/join/:code`
