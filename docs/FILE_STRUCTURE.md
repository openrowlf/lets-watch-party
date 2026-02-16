# File Structure

```
lets-watch-party/
├── convex/                    # Backend
│   ├── schema.ts             # Database schema
│   ├── queries.ts            # Read functions
│   ├── mutations.ts          # Write functions
│   ├── data/
│   │   └── ballot_2026.ts   # Static ballot data (20 categories)
│   └── seed.ts               # DB seed/reset functions
│
├── docs/                      # Documentation
│   ├── README.md             # Overview & quick links
│   ├── ARCHITECTURE.md       # High-level design
│   ├── DATA_MODEL.md         # Database schema
│   ├── ROUTES.md             # Page structure
│   ├── CONVEX.md             # Backend functions
│   └── USER_FLOW.md          # User journey
│
├── src/
│   ├── components/           # Reusable UI components
│   │   └── ui/              # shadcn/ui components
│   │       ├── button.tsx
│   │       ├── card.tsx
│   │       ├── badge.tsx
│   │       ├── input.tsx
│   │       ├── label.tsx
│   │       ├── tabs.tsx
│   │       ├── radio-group.tsx
│   │       └── separator.tsx
│   │
│   ├── routes/              # TanStack Router pages
│   │   ├── index.tsx        # Home page
│   │   ├── ballot.tsx       # Ballot page
│   │   ├── ballots.tsx      # All ballots page
│   │   ├── parties.tsx      # Parties list
│   │   ├── party.$partyId.tsx # Party detail
│   │   ├── join.$code.tsx   # Join party
│   │   └── __root.tsx       # Root layout
│   │
│   ├── styles.css           # Global styles
│   └── convex/              # Generated Convex types
│       └── _generated/      # Auto-generated types
│           └── api.ts       # Typed API
│
├── convex.json              # Convex config
├── package.json
├── tailwind.config.ts
└── vite.config.ts
```

## Key Files

### Backend
| File | Purpose |
|------|---------|
| `convex/schema.ts` | Table definitions + indexes |
| `convex/queries.ts` | Query functions (read) |
| `convex/mutations.ts` | Mutation functions (write) |

### Frontend Routes
| File | Route | Purpose |
|------|-------|---------|
| `routes/index.tsx` | `/` | Home page |
| `routes/ballot.tsx` | `/ballot` | Submit ballot |
| `routes/parties.tsx` | `/parties` | My parties |
| `routes/party.$partyId.tsx` | `/party/:id` | Party detail |
| `routes/join.$code.tsx` | `/join/:code` | Join party |
| `routes/ballots.tsx` | `/ballots` | All ballots |

## Import Patterns

### Component Imports
```typescript
// UI components
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

// Icons
import { Users, Crown } from 'lucide-react'

// Convex
import { useQuery, useMutation } from 'convex/react'
import { api } from '../../convex/_generated/api'
```

### Convex Functions
```typescript
// Queries
const categories = useQuery(api.queries.getCategories)
const party = useQuery(api.queries.getParty, { partyId })

// Mutations
const submitBallot = useMutation(api.mutations.submitBallot)
await submitBallot({ votes, partyId, userId })
```

## Configuration

### Environment
- `convex.json` - Project config (team, project)
- `.env.local` - Dev deployment URL

### Tailwind
- `tailwind.config.ts` - Design system
- `src/styles.css` - Global styles + animations

## Development Commands

```bash
# Start dev server
npm run dev

# Start Convex backend (separate terminal)
npx convex dev

# Reset database
npx convex run seed:seed
npx convex run seed:resetBallots

# View logs
npx convex logs --history 50

# Deploy (prod)
npx convex deploy
```

## Build for Production

```bash
npm run build        # Build client
npx convex deploy   # Deploy backend
```

## Database Tables

```
users           → User identity (name-based)
parties        → Watch party groups
partyMembers   → User-Party relationship
categories    → Award categories (20)
nominees       → Category nominees (100)
ballots        → User votes (party + category specific)
winners        → Revealed category winners
```

## Animation Keyframes

In `src/styles.css`:
- `fadeIn` - Card opens
- `fadeOut` - Card closes

Used on ballot cards for smooth expand/collapse.
