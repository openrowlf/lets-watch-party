# Architecture

## High-Level Overview

```
┌─────────────────────────────────────────────────────────┐
│                    Client (TanStack Start)               │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────┐  │
│  │   React UI  │  │  TanStack   │  │  localStorage   │  │
│  │  Components │  │   Router    │  │  (user identity)│  │
│  └──────┬──────┘  └──────┬──────┘  └─────────────────┘  │
│         │                │                               │
│         └───────┬────────┘                               │
│                 ↓                                        │
│        ┌────────────────────┐                           │
│        │  Convex Client     │                           │
│        │  (react-query)     │                           │
│        └─────────┬──────────┘                           │
│                  ↓                                       │
└──────────────────┼──────────────────────────────────────┘
                   ↓
┌─────────────────────────────────────────────────────────┐
│              Convex Cloud (Backend)                      │
│  ┌────────────────────────────────────────────────────┐ │
│  │                    Queries                         │ │
│  │  - getCategories      - getMyParties              │ │
│  │  - getParty           - getPartyBallotStatus      │ │
│  │  - getPartyScores     - getUserPartyBallot        │ │
│  └────────────────────────────────────────────────────┘ │
│  ┌────────────────────────────────────────────────────┐ │
│  │                   Mutations                        │ │
│  │  - createParty        - submitBallot              │ │
│  │  - joinParty          - getOrCreateUser           │ │
│  └────────────────────────────────────────────────────┘ │
│  ┌────────────────────────────────────────────────────┐ │
│  │                   Database                         │ │
│  │  - users       - parties    - partyMembers        │ │
│  │  - categories  - nominees   - ballots             │ │
│  │  - winners                                   │ │
│  └────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────┘
```

## Client-Side Stack

| Layer | Technology | Purpose |
|-------|------------|---------|
| Framework | TanStack Start | Full-stack React framework |
| Routing | TanStack Router | Type-safe file-based routing |
| Styling | Tailwind CSS | Utility-first styling |
| UI Components | shadcn/ui | Accessible component library |
| State | React hooks + Convex | Local + server state |
| Auth | localStorage | Simple name-based identity |

## Backend (Convex)

Convex provides:
- **Database** - Document store with indexes
- **Queries** - Read functions with real-time subscriptions
- **Mutations** - Write functions with automatic conflict resolution
- **Real-time** - Automatic updates when data changes

### Why Convex?

1. **No API layer** - Functions call directly from client
2. **Real-time** - Subscriptions update UI automatically
3. **Type-safe** - Generated TypeScript types
4. **Simple auth** - No auth server needed (localStorage for identity)

## Data Flow

### Reading Data

```
Component → useQuery(Convex function) → Convex Cloud → Database
                                           ↓
                        Real-time subscription ← Component
```

### Writing Data

```
Component → useMutation(Convex function) → Convex Cloud → Database
                                           ↓
                        Real-time subscription ← Other Components
```

## Key Design Decisions

### User Identity
- Stored in localStorage (simple, no auth server)
- User provides name on first visit
- Re-uses same userId for all parties

### Party Isolation
- Ballots are party-specific (partyId in ballot)
- Each party has independent results
- Users can have different ballots per party

### Scoring
- Points only count after category winner is revealed
- Allows suspense until ceremony
- Real-time score updates as winners are added
