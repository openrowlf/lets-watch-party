# 7_Convex_Auth_Functions.md

## Get Current User

Create `convex/auth.ts`:

```typescript
import { query } from "./_generated/server";

export const getCurrentUser = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    return identity;
  },
});
```

## Usage in Client

```typescript
import { useQuery } from "convex/react";
import { api } from "../convex/_generated/api";

function UserInfo() {
  const user = useQuery(api.auth.getCurrentUser);

  if (user === undefined) return <div>Loading...</div>;
  if (user === null) return <div>Not signed in</div>;

  return <div>Hello, {user.name}!</div>;
}
```

## Protect Server Functions

```typescript
import { mutation, query } from "./_generated/server";

export const createParty = mutation({
  args: { name: v.string() },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    
    if (!identity) {
      throw new Error("Unauthorized");
    }

    // Create party with identity.tokenIdentifier as user ID
    return await ctx.db.insert("parties", {
      hostId: identity.tokenIdentifier,
      name: args.name,
      createdAt: Date.now(),
    });
  },
});
```
