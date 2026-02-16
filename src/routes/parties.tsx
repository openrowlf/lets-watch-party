import { useState } from 'react'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useQuery, useMutation } from 'convex/react'
import { api } from '../../convex/_generated/api'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Loader2, Plus, Users, Copy, Check } from 'lucide-react'

export const Route = createFileRoute('/parties')({ component: PartiesPage })

function PartiesPage() {
  const navigate = useNavigate()
  const createParty = useMutation(api.mutations.createParty)
  const joinParty = useMutation(api.mutations.joinParty)
  const user = useQuery(api.auth.getUser)
  const ballotTemplates = useQuery(api.queries.getBallotTemplates)
  
  // State
  const [isCreating, setIsCreating] = useState(false)
  const [isJoining, setIsJoining] = useState(false)
  const [newPartyName, setNewPartyName] = useState('')
  const [selectedTemplateId, setSelectedTemplateId] = useState('')
  const [joinCode, setJoinCode] = useState('')
  const [copiedCode, setCopiedCode] = useState<string | null>(null)
  const [pendingParty, setPendingParty] = useState<{ id: string; code: string; name: string } | null>(null)

  const partiesQuery = useQuery(api.queries.getMyParties, { userId: user?._id })

  const handleCreateParty = async () => {
    if (!newPartyName.trim()) return
    
    try {
      const result = await createParty({
        name: newPartyName,
        ballotTemplateId: selectedTemplateId ? (selectedTemplateId as any) : undefined,
      })
      setPendingParty({ id: result.partyId, code: result.inviteCode, name: newPartyName })
      setNewPartyName('')
      setSelectedTemplateId('')
      setIsCreating(false)
    } catch (error) {
      alert('Failed to create party')
    }
  }

  const handleJoinParty = async () => {
    if (!joinCode.trim()) return
    
    try {
      const result = await joinParty({
        inviteCode: joinCode,
      })
      if (result.alreadyMember) {
        alert('You are already a member of this party!')
      } else {
        navigate(`/party/${result.partyId}`)
      }
      setJoinCode('')
      setIsJoining(false)
    } catch (error) {
      alert('Invalid invite code')
    }
  }

  const copyInviteCode = (code: string) => {
    navigator.clipboard.writeText(code)
    setCopiedCode(code)
    setTimeout(() => setCopiedCode(null), 2000)
  }

  // Party edit/delete moved to the party detail page.

  if (user === undefined) {
    return (
      <div className="container mx-auto py-8 text-center">
        <Loader2 className="h-8 w-8 animate-spin mx-auto" />
        <p className="mt-2 text-muted-foreground">Loading profile...</p>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="container mx-auto py-8 text-center">
        <p className="text-muted-foreground">Please sign in to manage parties.</p>
      </div>
    )
  }
  if (partiesQuery === 'skip') {
    return (
      <div className="container mx-auto py-8 text-center">
        <Loader2 className="h-8 w-8 animate-spin mx-auto" />
        <p className="mt-2 text-muted-foreground">Loading parties...</p>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-6 md:py-8 max-w-2xl">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">🎉 My Parties</h1>
        <Button variant="outline" onClick={() => navigate('/')}>
          Back to Home
        </Button>
      </div>

      <div className="mb-4 flex items-center gap-2">
        <span className="text-muted-foreground">Signed in as:</span>
        <Badge variant="secondary">{user.name || user.email || 'User'}</Badge>
      </div>

      {pendingParty && (
        <Card className="mb-6 border-green-500 bg-green-50/50">
          <CardContent className="pt-6">
            <div className="text-center">
              <h3 className="text-xl font-bold mb-2">🎉 Party Created!</h3>
              <p className="text-muted-foreground mb-4">Share this invite code with friends:</p>
              <div className="inline-flex items-center gap-3 bg-background border rounded-lg px-6 py-3 mb-4">
                <span className="text-3xl font-mono font-bold tracking-wider">{pendingParty.code}</span>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => copyInviteCode(pendingParty.code)}
                >
                  {copiedCode === pendingParty.code ? (
                    <Check className="w-4 h-4 text-green-600" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </Button>
              </div>
            </div>
            <div className="flex justify-center gap-3 mt-6">
              <Button onClick={() => navigate(`/party/${pendingParty.id}`)}>
                Go to Party
              </Button>
              <Button variant="outline" onClick={() => setPendingParty(null)}>
                Close
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="space-y-4 mb-8">
        {!partiesQuery || partiesQuery === 'skip' ? (
          <Card className="p-8 text-center">
            <Loader2 className="w-12 h-12 mx-auto animate-spin text-muted-foreground mb-4" />
            <p className="text-muted-foreground">Loading parties...</p>
          </Card>
        ) : partiesQuery.length === 0 ? (
          <Card className="p-8 text-center">
            <Users className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No parties yet</h3>
            <p className="text-muted-foreground mb-4">Create a party or join one with an invite code</p>
          </Card>
        ) : (
          partiesQuery.map((party: any) => (
            <Link key={party._id} to="/party/$partyId" params={{ partyId: party._id }} className="block no-underline">
              <Card className="cursor-pointer hover:shadow-md transition-shadow">
                <CardContent className="p-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <Users className="w-5 h-5 text-primary" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-semibold truncate">{party.name}</h3>
                      <p className="text-sm text-muted-foreground">
                        {party.role === 'owner' ? 'You created this party' : 'You joined this party'}
                      </p>
                      {party.ballotTemplateName && (
                        <p className="text-xs text-muted-foreground">Type: {party.ballotTemplateName}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">Party</Badge>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))
        )}
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plus className="w-5 h-5" />
              Create Party
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isCreating ? (
              <div className="space-y-4">
                {(ballotTemplates?.length || 0) === 0 && (
                  <p className="text-sm text-muted-foreground">
                    No party types yet. Add one before creating parties.
                  </p>
                )}
                <div>
                  <Label htmlFor="partyName">Party Name</Label>
                  <Input 
                    id="partyName"
                    placeholder="Oscars 2026 Watch Party"
                    value={newPartyName}
                    onChange={(e) => setNewPartyName(e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="ballotTemplate">Party Type</Label>
                  <select
                    id="ballotTemplate"
                    className="mt-1 w-full p-2 border rounded bg-white"
                    value={selectedTemplateId}
                    onChange={(e) => setSelectedTemplateId(e.target.value)}
                  >
                    <option value="">Select a template</option>
                    {(ballotTemplates || []).map((template: any) => (
                      <option key={template._id} value={template._id}>
                        {template.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex gap-2">
                  <Button
                    onClick={handleCreateParty}
                    disabled={!newPartyName.trim() || (!selectedTemplateId && (ballotTemplates?.length || 0) > 0)}
                  >
                    Create
                  </Button>
                  <Button variant="outline" onClick={() => setIsCreating(false)}>
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <Button onClick={() => setIsCreating(true)} className="w-full">
                Create a New Party
              </Button>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              Join Party
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isJoining ? (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="joinCode">Invite Code</Label>
                  <Input 
                    id="joinCode"
                    placeholder="ABC123"
                    value={joinCode}
                    onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                    className="uppercase font-mono tracking-wider"
                  />
                </div>
                <div className="flex gap-2">
                  <Button onClick={handleJoinParty} disabled={!joinCode.trim()}>
                    Join
                  </Button>
                  <Button variant="outline" onClick={() => setIsJoining(false)}>
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <Button onClick={() => setIsJoining(true)} variant="outline" className="w-full">
                Join with Invite Code
              </Button>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default PartiesPage
