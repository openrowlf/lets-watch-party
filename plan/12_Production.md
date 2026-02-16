# 12_Production.md

## Before Deploying

### Environment Variables
```bash
npx convex env set BETTER_AUTH_SECRET=<strong-secret>
npx convex env set SITE_URL=https://your-domain.com
npx convex env set GITHUB_CLIENT_ID=...
npx convex env set GITHUB_CLIENT_SECRET=...
```

### OAuth Callback URLs
Update in GitHub/Google:
- `https://your-domain.com/api/auth/callback/github`

### Deploy
```bash
npx convex deploy
```

## Verify
- [ ] Sign in with GitHub works
- [ ] Sessions persist
- [ ] Protected routes work
