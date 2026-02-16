# User Flow

## First Visit

### Step 1: Enter Name
```
User arrives at /parties (or any page)

→ If no localStorage entry:
  └─→ Show "Welcome!" screen
     └─→ Input: Your Name
     └─→ Button: Continue
         └─→ Creates user in DB
         └─→ Saves userId to localStorage
         └─→ Shows parties list
```

**localStorage keys:**
- `watchparty_name` - User's display name
- `watchparty_userId` - User's database ID

---

## Creating a Party

### Step 1: Create Party Form
```
Parties page → "Create Party" button
└─→ Show form
   └─→ Input: Party Name (e.g., "Oscars 2026")
   └─→ Button: Create

→ Backend:
   └─→ Create party record
   └─→ Add creator as owner member
   └─→ Generate 6-char invite code
   └─→ Return { partyId, inviteCode }
```

### Step 2: Party Created
```
→ Show success card:
   └─→ Display invite code (copy button)
   └─→ Share link: /join/CODE
   └─→ Buttons: "Go to Party" | "Close"
```

---

## Joining a Party

### Via Invite Link
```
User visits /join/ABC123

→ If no name in localStorage:
   └─→ Enter name → Create user → Continue

→ Call joinParty({ inviteCode: "ABC123", userId })
   └─→ Find party by code
   └─→ Add user to partyMembers
   └─→ Navigate to /party/$partyId
```

### Via Invite Code
```
Parties page → "Join with Invite Code"
└─→ Input: ABC123
└─→ Button: Join
   └─→ Call joinParty(inviteCode, userId)
   └─→ Navigate to party
```

---

## Filling Out a Ballot

### From Party Page
```
Party page → "Fill Out Ballot" button
└─→ Navigate to /ballot?party=$partyId
```

### Ballot Flow
```
1. Page loads with saved ballot (if any)
   └─→ Query: getUserPartyBallot(userId, partyId)
   └─→ Populate selectedVotes state

2. First incomplete category auto-expands
   └─→ useEffect finds first category without votes
   └─→ setExpandedCard(categoryId)

3. User selects nominee
   └─→ Click nominee → handleVoteSelect()
   └─→ Updates selectedVotes state
   └─→ Shows point picker

4. User assigns points
   └─→ Click number (1-20) → handlePointAssign()
   └─→ Updates selectedVotes state
   └──→ Auto-closes current card
   └─→ Opens next incomplete category

5. Repeat until all 20 categories complete

6. Click "Submit Ballot"
   └─→ Validate: all categories have votes
   └─→ Call submitBallot({ votes[], partyId, userId })
   └─→ Save/update all ballots in DB
   └─→ Show success message
   └─→ Show "Edit Ballot" button
```

### Editing Ballot
```
Submitted state:
└─→ Title: "📋 My Ballot"
└─→ "Edit Ballot" button → setIsBallotSubmitted(false)
   └─→ Can modify votes again
   └─→ Submit again to save changes
```

---

## Viewing Party Results

### Members Tab
```
Party page → "Members" tab
└─→ List all party members
   └─→ Avatar with first letter
   └─→ Name
   └─→ Role: Host (crown) or Member
```

### Live Results Tab
```
Party page → "Live Results" tab

Section 1: Ballots Submitted
├─→ Users who submitted ballots
├─→ Shows: [Avatar] [Name] [X / 20 categories]
└─→ Sorted: most categories complete first

Section 2: Points
├─→ Only appears after winners revealed
├──→ Points only count for revealed categories
├─→ Shows: [Rank] [Name] [Score pts]
└─→ Sorted: highest score first
```

---

## Data Flow Diagrams

### Creating/Joining Party

```
┌─────────────┐     ┌─────────────┐     ┌─────────────────┐
│ User        │────→│ Frontend    │────→│ joinParty()     │
│ (localStorage)│     │             │     │ createParty()   │
└─────────────┘     └─────────────┘     └────────┬────────┘
                                                │
                                         ┌───────↓────────┐
                                         │ Convex DB      │
                                         │ - parties      │
                                         │ - partyMembers │
                                         │ - users        │
                                         └────────────────┘
```

### Submitting Ballot

```
┌─────────────┐     ┌─────────────┐     ┌─────────────────┐
│ User        │────→│ BallotPage  │────→│ submitBallot()  │
│ Clicks      │     │ selectedVotes│    │ (mutation)      │
│ "Submit"    │     └──────┬──────┘     └────────┬────────┘
└─────────────┘            │                      │
                          │              ┌───────↓────────┐
                   ┌───────↓────────┐     │ Convex DB      │
                   │ React State   │     │ - ballots      │
                   │ updated       │     └────────────────┘
                   └────────────────┘
                          │
                          ↓
                   ┌─────────────┐
                   │ UI Updates  │
                   │ - Success   │
                   │ - Edit btn  │
                   └─────────────┘
```

### Viewing Results (Real-Time)

```
┌─────────────┐     ┌─────────────┐     ┌─────────────────┐
│ User B      │←───│ Convex      │←───│ User A          │
│ Sees score  │     │ Real-time   │     │ Submits ballot  │
└─────────────┘     │ Subscription│     └────────────────┘
                    └──────┬──────┘
                           │
                    ┌──────↓────────┐
                    │ DB Change     │
                    │ Triggers      │
                    │ Subscription  │
                    └───────────────┘
```

---

## State Management

### Client State (React)
```typescript
// Ballot page
const [selectedVotes, setSelectedVotes] = useState({})
const [expandedCard, setExpandedCard] = useState(null)
const [isBallotSubmitted, setIsBallotSubmitted] = useState(false)

// Parties page
const [step, setStep] = useState('name') // 'name' | 'parties'
const [userId, setUserId] = useState(null)
```

### Server State (Convex)
- All data in Convex DB
- Real-time sync via subscriptions
- No Redux/Context needed

### Persistence
- `localStorage` - User identity (name, userId)
- Convex DB - All application data

---

## Error Handling

### User Errors (handled gracefully)
- Invalid invite code → "Invalid invite code" alert
- Missing name → "Please enter your name" validation
- Incomplete ballot → Submit button disabled

### System Errors (try/catch)
```typescript
try {
  await submitBallot({...})
} catch (error) {
  alert('Failed to submit: ' + error.message)
}
```

---

## Browser Support

- Modern browsers (Chrome, Firefox, Safari, Edge)
- localStorage required for user identity
- Convex requires WebSocket connection
