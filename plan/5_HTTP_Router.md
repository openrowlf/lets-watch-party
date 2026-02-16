# 5_HTTP_Router.md

## Update HTTP Handler

Create/update `convex/http.ts`:

```typescript
import { httpRouter } from "convex/server";
import { authComponent, createAuth } from "./betterAuth/auth";

const http = httpRouter();

authComponent.registerRoutes(http, createAuth);

export default http;
```

This mounts all Better Auth endpoints:
- `/api/auth/sign-in`
- `/api/auth/sign-up`
- `/api/auth/callback/github`
- etc.
