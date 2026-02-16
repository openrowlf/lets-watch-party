# LetsWatch Party

A real-time collaborative ballot app for watching events together (e.g., Oscars predictions).

## Quick Links

- **Dev Server:** http://localhost:3000/
- **Repo:** github.com/stevep/watch-party
- **Tech Stack:** TanStack Start + Convex + Better-Auth + shadcn/ui + Tailwind

## Features

### Parties
- Create/join parties with invite codes
- Invite friends via code or link (`/join/CODE`)
- Party host with crown icon 👑
- Member list with join dates

### Ballots
- Party-specific ballots (each party has its own)
- 20 Oscar categories with 5 nominees each
- Point assignment (1-20, unique values)
- Editable ballots (go back and make changes)
- Progress tracking

### Live Results
- Real-time updates via Convex
- Ballot status (categories completed)
- Points update as winners are revealed
- Leaderboard sorted by total points

## Getting Started

```bash
cd lets-watch-party
npm run dev        # Start dev server
npx convex dev     # Start Convex backend
```

## User Flow

1. Enter your name (stored in localStorage)
2. Create a party OR join via invite link
3. Fill out ballot for the party
4. View live results to see scores

## Key Concepts

- **Party:** A group of users sharing a ballot
- **Ballot:** User's picks for all 20 categories
- **Vote:** Single category pick + points
- **Winner:** Revealed category winner (triggers scoring)

## Files

```
docs/
  README.md           ← You are here
  ARCHITECTURE.md     → High-level design
  DATA_MODEL.md       → Database schema
  ROUTES.md           → Page structure
  CONVEX.md           → Backend functions
  USER_FLOW.md        → User journey
```
