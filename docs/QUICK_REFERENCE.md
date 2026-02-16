# Quick Reference

## Commands

### Development
```bash
# Start everything
npm run dev

# Separate terminal
npx convex dev

# View logs
npx convex logs --history 50

# Reset database
npx convex run seed:seed       # Full reset
npx convex run seed:resetBallots  # Clear ballots only
```

### Build & Deploy
```bash
# Build client
npm run build

# Deploy backend
npx convex deploy
```

## Common Tasks

### Add a New Category
1. Edit `convex/data/ballot_2026.ts`
2. Add category object with nominees
3. Run `npx convex run seed:seed`

### Add a New UI Component
1. Copy from shadcn/ui or create manually
2. Put in `src/components/ui/`
3. Import in route file

### Modify Queries
1. Edit `convex/queries.ts`
2. Changes auto-sync on next `npx convex dev`
3. Types regenerate automatically

### Modify Mutations
1. Edit `convex/mutations.ts`
2. Changes sync on save
3. Test with frontend

### Change Styling
1. Tailwind classes in component files
2. Global styles in `src/styles.css`
3. Animations in tailwind.config.ts

## Database Operations

### View Data
```bash
# List tables
npx convex data

# View categories
npx convex data categories

# View parties
npx convex data parties

# View ballots
npx convex data ballots
```

### Query Specific Data
```typescript
// In queries.ts, add helper:
export const getCategoryByName = query({
  args: { name: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("categories")
      .filter(q => q.eq(q.field("name"), args.name))
      .first()
  }
})
```

## Debugging

### Check Server
```bash
# Is it running?
curl http://localhost:3000/

# View logs
npx convex logs --history 100
```

### Check Database
```bash
# Count records
npx convex data | wc -l

# Query specific
npx convex data parties
```

### Clear State
```bash
# Clear localStorage (browser DevTools)
localStorage.clear()

# Reset database
npx convex run seed:resetBallots
```

## Environment Variables

```
CONVEX_DEPLOYMENT=reminiscent-kiwi-968  # Dev deployment name
VITE_CONVEX_URL=...                    # Prod URL (after deploy)
```

## Troubleshooting

### "Mutation changed while running"
```bash
# Restart Convex dev server
pkill -f "convex"
npx convex dev
```

### "Module not found"
```bash
# Restart dev server
npm run dev
```

### "Cannot find function"
```bash
# Make sure convex dev is running
# Check function name matches
# Check args match schema
```

## Convex Dashboard

View at: https://dashboard.convex.dev/d/reminiscent-kiwi-968

Shows:
- Functions
- Database
- Logs
- Deployments

## Tech Stack Versions

```bash
node v22.22.0
vite v7.3.1
@tanstack/start v1.x
convex v1.x
tailwindcss v4.x
```

## File Locations

| What | Where |
|------|-------|
| Routes | `src/routes/*.tsx` |
| Backend | `convex/*.ts` |
| Components | `src/components/ui/*.tsx` |
| Styles | `src/styles.css` |
| Config | `convex.json`, `tailwind.config.ts` |

## Quick Links

- **Dev:** http://localhost:3000/
- **Dashboard:** https://dashboard.convex.dev/d/reminiscent-kiwi-968
- **Docs:** https://docs.convex.dev
- **TanStack Router:** https://tanstack.com/router
- **Tailwind:** https://tailwindcss.com
