# Routes

## Route Structure

```
/
├── /ballot          → BallotPage
├── /ballots         → AllBallotsPage
├── /parties         → PartiesPage
├── /party/$partyId  → PartyPage
├── /join/$code      → JoinPage
└── /                 → HomePage
```

## Pages

### `/` - Home
**File:** `src/routes/index.tsx`

Landing page with navigation to:
- Fill Out Ballot
- My Parties
- All Ballots

---

### `/ballot` - Ballot Page
**File:** `src/routes/ballot.tsx`

**Purpose:** Submit/edit predictions for a party

**Query Parameters:**
- `?party=partyId` - Party-specific ballot (optional)

**State:**
- `selectedVotes` - Map of categoryId → {nomineeId, points}
- `expandedCard` - Currently open category
- `isBallotSubmitted` - Has user submitted?

**Features:**
- Collapsible category cards
- Nominee selection (radio buttons)
- Point assignment (1-20, unique values)
- Auto-expand next incomplete category
- "Back to Party" link when viewing party ballot

**Mutations:**
- `submitBallot(votes, partyId, userId)` - Save all votes

---

### `/ballots` - All Ballots
**File:** `src/routes/ballots.tsx`

**Purpose:** View all submitted ballots (admin view)

**Features:**
- List of all users with ballots
- Expandable to see all votes
- Shows nominee + points per category

---

### `/parties` - Parties List
**File:** `src/routes/parties.tsx`

**Purpose:** Manage user's parties

**State:**
- `step` - "name" (first visit) or "parties"
- `userId` - From localStorage
- `partiesQuery` - User's parties

**Flow:**
1. First visit → Enter name → Create localStorage entry
2. Show list of parties
3. Create new party → Get invite code
4. Join with code

**Mutations:**
- `getOrCreateUser(name)` - Create user
- `createParty(name, userId)` - Create party
- `joinParty(inviteCode, userId)` - Join party

---

### `/party/$partyId` - Party Page
**File:** `src/routes/party.$partyId.tsx`

**Purpose:** Party hub with members and results

**Features:**
- Party name and invite code
- "Fill Out Ballot" button (links to `/ballot?party=...`)
- Tabs: Members | Live Results

**Tabs:**

**Members:**
- List all members
- Host marked with crown 👑
- Shows join date

**Live Results:**
- Ballots Submitted section: users with completed ballots
- Points section: scores (only after winners revealed)

**Queries:**
- `getParty(partyId)` - Party + members
- `getPartyBallotStatus(partyId)` - Who submitted ballots
- `getPartyScores(partyId)` - Scores (weighted by revealed winners)

---

### `/join/$code` - Join Page
**File:** `src/routes/join.$code.tsx`

**Purpose:** Join a party via invite link

**URL:** `/join/ABC123`

**Flow:**
1. User arrives with invite code in URL
2. If no name → Enter name
3. Call `joinParty(code, userId)`
4. Navigate to party page

**State:**
- `step` - "name" or "joining"
- `code` - Extracted from URL path

**Mutations:**
- `getOrCreateUser(name)` - Create user
- `joinParty(inviteCode, userId)` - Add to party

---

## Navigation Flow

```
Home
├── Fill Out Ballot → /ballot (no party)
├── My Parties      → /parties
│   ├── Create Party → [success] → Party Page
│   └── Join Party   → /join/CODE → Party Page
│   └── Click Party  → /party/$id → Party Page
└── All Ballots      → /ballots
```

```
Party Page
├── Fill Out Ballot → /ballot?party=$id
├── Back to Parties → /parties
└── Tabs: Members | Live Results
```

```
Join Page (/join/CODE)
└── Enter Name → Join Party → Party Page
```

## Component Hierarchy

```
BallotPage
├── StickyHeader (progress bar)
├── WinnersCard (if winners revealed)
└── CategoryCards (20x)
    ├── CardHeader (category name, badge)
    └── CardContent (nominees, point picker)

PartyPage
├── Header (name, invite code, Fill Ballot button)
└── Tabs
    ├── MembersTab → MemberList
    └── ResultsTab
        ├── BallotStatusSection
        └── ScoresSection

PartiesPage
├── (NameEntryStep) if first visit
└── (PartiesListStep)
    ├── PartyCards (click → /party/$id)
    └── Create/Join Cards
```

## Route Conventions

- TanStack Router file-based routing
- Dynamic params: `$partyId`, `$code`
- Query params: `?party=xxx`
- Export: `export const Route = createFileRoute('/path')({ component: Page })`
