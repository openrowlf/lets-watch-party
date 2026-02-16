# Convex Backend Functions

## Overview

Convex functions are defined in `convex/` directory:
- `schema.ts` - Database schema
- `queries.ts` - Read functions
- `mutations.ts` - Write functions

Functions are called from client via:
```typescript
useQuery(api.queries.functionName, args)
useMutation(api.mutations.functionName, args)
```

## Queries (Read-Only)

### getCategories
Returns all categories with their nominees, sorted by display order.

```typescript
getCategories() → Category[]
// Returns: { _id, name, displayOrder, isRevealed, nominees[] }
```

**Usage:** Ballot page to display categories

---

### getUserPartyBallot
Returns user's votes for a specific party.

```typescript
getUserPartyBallot({ userId?, partyId? }) → Record<string, { nomineeId, points }>
// Keyed by categoryId
```

**Usage:** Load saved ballot when editing

---

### getParty
Returns party details with member list.

```typescript
getParty({ partyId }) → {
  _id, name, inviteCode, memberCount,
  members: [{ userId, name, role, joinedAt }]
}
```

**Usage:** Party page header and members list

---

### getMyParties
Returns all parties the current user belongs to.

```typescript
getMyParties({ userId? }) → Party[]
// Returns: { _id, name, role, joinedAt }
```

**Usage:** Parties list page

---

### getPartyBallotStatus
Returns all users who submitted ballots for a party, sorted by completion.

```typescript
getPartyBallotStatus({ partyId }) → [{
  userId, name, ballotCount, totalPoints
}]
```

**Usage:** Live Results → "Ballots Submitted" section

---

### getPartyScores
Returns scores for a party (only counts points from revealed categories).

```typescript
getPartyScores({ partyId }) → [{
  userId, name, totalPoints, ballotCount
}]
// Sorted: highest points first
```

**Usage:** Live Results → "Points" section

---

### getPartyMembers
Returns all members of a party with details.

```typescript
getPartyMembers({ partyId }) → [{
  userId, name, email, role, joinedAt
}]
```

**Usage:** Party members tab

---

### getAllBallots
Returns all ballots grouped by user (admin function).

```typescript
getAllBallots() → [{
  userId, userName, voteCount, votes[]
}]
```

**Usage:** /ballots page

---

### getWinners
Returns all revealed category winners.

```typescript
getWinners() → [{
  _id, categoryId, nomineeId, categoryName, nomineeName, movie
}]
```

**Usage:** Winners section on ballot page

---

### getCurrentUser
Returns current user by stored ID.

```typescript
getCurrentUser({ userId? }) → { id, name, email } | null
```

**Usage:** Verify user exists

---

## Mutations (Write Functions)

### getOrCreateUser
Creates or returns existing user by name.

```typescript
getOrCreateUser({ name }) → userId
// Creates: { email: "name-xxx@party.local", name, createdAt }
```

**Usage:** First visit, join page

---

### createParty
Creates a new party with the current user as owner.

```typescript
createParty({ name, userId }) → { partyId, inviteCode }
// inviteCode: 6 random uppercase characters
```

**Usage:** Parties page → Create Party

---

### joinParty
Adds user to a party via invite code.

```typescript
joinParty({ inviteCode, userId }) → { partyId, alreadyMember }
// If already member, returns { alreadyMember: true }
```

**Usage:** Join page, Parties page

---

### submitBallot
Saves or updates all votes for a user in a party.

```typescript
submitBallot({ votes[], partyId?, userId }) → { success, votesSubmitted }
// votes: [{ categoryId, nomineeId, points }]
// Updates existing ballots, creates new ones
```

**Usage:** Ballot page → Submit button

---

### submitVote
Saves a single vote (used for incremental saves).

```typescript
submitVote({ categoryId, nomineeId, points, partyId?, userId }) → { success, ballotId }
```

**Usage:** Alternative to submitBallot

---

### clearBallot
Deletes all ballots for the current user.

```typescript
clearBallot() → { success, votesDeleted }
```

**Usage:** Reset ballot (not currently exposed in UI)

---

## Query/Mutation Patterns

### Loading Party Data

```typescript
// Single query for party + members
const partyQuery = useQuery(api.queries.getParty, { partyId })

// Dependent query for scores
const scoresQuery = useQuery(api.queries.getPartyScores, { partyId })
```

### Mutating Data

```typescript
const submitBallot = useMutation(api.mutations.submitBallot)

const handleSubmit = async () => {
  await submitBallot({ votes, partyId, userId })
  // UI updates automatically via queries
}
```

### Optimistic Updates

Convex handles this automatically - queries re-fetch after mutations.

## Real-Time Subscriptions

All queries are real-time by default. When data changes:

1. Convex detects change
2. Subscribed components re-render
3. No manual refresh needed

Example:
```typescript
// Component A submits ballot
await submitBallot({...})

// Component B (different browser) automatically sees update
const ballots = useQuery(api.queries.getPartyBallotStatus, { partyId })
// → Re-renders with new data
```

## Error Handling

Mutations throw on error. Handle in component:

```typescript
try {
  await submitBallot({...})
} catch (error) {
  alert('Failed to submit: ' + error.message)
}
```

## Performance

### Indexed Queries

All queries use indexes where possible:
- `partyMembers.byParty` - Members of a party
- `ballots.byUserAndCategory` - User's vote for category
- `ballots.byParty` - All ballots for party

### Avoiding Large Queries

- `getAllBallots` - Returns all data (use sparingly)
- Consider pagination for large datasets

## Function Location

```
convex/
├── schema.ts        # Database schema
├── queries.ts       # All query functions
├── mutations.ts     # All mutation functions
└── data/
    └── ballot_2026.ts  # Static ballot data
```

## Generated API

Run `npx convex dev` to generate:
- `convex/_generated/api.ts` - Typed API for client
- TypeScript definitions for all tables
