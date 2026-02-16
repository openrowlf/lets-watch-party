# 2_Package_Replacement.md

## Replace Old Package

```bash
npm uninstall @convex-dev/auth
npm install @convex-dev/better-auth
```

## Verify Installation

Check `package.json` has:
```json
{
  "better-auth": "^1.4.18",
  "@convex-dev/better-auth": "^0.x.x"
}
```
