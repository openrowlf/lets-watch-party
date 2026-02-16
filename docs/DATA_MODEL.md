# Data Model

## Schema Overview

Convex uses a document-store database with tables and indexes.

## Tables

### users
Simple user identity (name-based, no password).

| Field | Type | Description |
|-------|------|-------------|
| _id | id | Auto-generated |
| email | string | `${name}-${timestamp}@party.local` |
| name | string | User's display name |
| createdAt | number | Unix timestamp |

**Indexes:** `byEmail`

---

### parties
Watch party groups.

| Field | Type | Description |
|-------|------|-------------|
| _id | id | Auto-generated |
| name | string | Party name (e.g., "Oscars 2026") |
| createdBy | id (users) | Creator's userId |
| inviteCode | string | 6-char uppercase code |
| createdAt | number | Unix timestamp |

**Indexes:** `byInviteCode`

---

### partyMembers
Many-to-many relationship between users and parties.

| Field | Type | Description |
|-------|------|-------------|
| _id | id | Auto-generated |
| partyId | id (parties) | Party reference |
| userId | id (users) | User reference |
| role | "owner" \| "member" | Member role |
| joinedAt | number | Unix timestamp |

**Indexes:** `byParty`, `byUser`, `byUserAndParty`

---

### categories
Award categories (e.g., "Best Picture").

| Field | Type | Description |
|-------|------|-------------|
| _id | id | Auto-generated |
| name | string | Category name |
| displayOrder | number | Sort order (1-20) |
| isRevealed | boolean | Winner announced? |

**Indexes:** `byOrder`

---

### nominees
Nominees for each category.

| Field | Type | Description |
|-------|------|-------------|
| _id | id | Auto-generated |
| categoryId | id (categories) | Parent category |
| name | string | Nominee name |
| movie | string? | Movie title (for acting) |
| imageUrl | string? | Poster image URL |

**Indexes:** `byCategory`

---

### ballots
User votes for a category in a party.

| Field | Type | Description |
|-------|------|-------------|
| _id | id | Auto-generated |
| userId | id (users) | Voter |
| partyId | id (parties)? | Party (optional) |
| categoryId | id (categories) | Category voted |
| nomineeId | id (nominees) | Selected nominee |
| points | number | Points assigned (1-20) |
| submittedAt | number | Unix timestamp |

**Indexes:** `byUser`, `byParty`, `byUserAndCategory`

---

### winners
Revealed category winners.

| Field | Type | Description |
|-------|------|-------------|
| _id | id | Auto-generated |
| categoryId | id (categories) | Category |
| nomineeId | id (nominees) | Winning nominee |
| announcedAt | number | Unix timestamp |

**Indexes:** `byCategory`

---

## Relationships Diagram

```
users (1) ───────┐
                 │
partyMembers (N) ─── (N) parties ─── (1) categories (1) ─── (N) nominees
                 │                                        │
                 └──── (N) ballots ───────────────────────┘
                       (N)
                       │
                  (N) winners
```

## Query Patterns

### Get user's parties
```typescript
// partyMembers.filter(userId == currentUser) → parties
getMyParties(userId)
```

### Get party with members
```typescript
// party + partyMembers.filter(partyId) + users
getParty(partyId)
```

### Get party ballot status
```typescript
// ballots.filter(partyId) → group by user
getPartyBallotStatus(partyId)
```

### Get party scores
```typescript
// ballots.filter(partyId) + categories.isRevealed → sum points by user
getPartyScores(partyId)
```

### Get user's ballot for party
```typescript
// ballots.filter(userId, partyId) → group by category
getUserPartyBallot(userId, partyId)
```
