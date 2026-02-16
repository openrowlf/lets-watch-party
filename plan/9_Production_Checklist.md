# 9_Production_Checklist.md

## Before Deploying

### Environment Variables
```bash
# Set production values
npx convex env set BETTER_AUTH_SECRET=<strong-secret>
npx convex env set SITE_URL=https://your-domain.com

# OAuth providers
npx convex env set GITHUB_CLIENT_ID=...
npx convex env set GITHUB_CLIENT_SECRET=...
```

### OAuth Callback URLs
Update in provider dashboards:
- GitHub: `https://your-domain.com/api/auth/callback/github`
- Google: `https://your-domain.com/api/auth/callback/google`

### Deploy Convex
```bash
npx convex deploy
```

### Verify
- [ ] Sign in with GitHub works
- [ ] Sessions persist
- [ ] Protected routes work
- [ ] No console errors

## Rollback
If issues:
1. Revert commit
2. `npx convex deploy`
3. Test in dev first
