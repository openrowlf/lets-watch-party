# 11_Testing.md

## Testing Checklist

### Integration Tests
- [ ] GitHub OAuth flow (dev)
- [ ] Email/password signup (if enabled)
- [ ] Sign in/sign out cycles
- [ ] Session persists across page reloads
- [ ] Protected routes redirect correctly

### Functional Tests
- [ ] User can create a party
- [ ] User can submit a ballot
- [ ] Users see only their own parties

## Test Commands

```bash
# Start Convex
npx convex dev

# Start app
npm run dev

# Test OAuth in incognito
```
