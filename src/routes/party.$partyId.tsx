import { useState } from 'react'
import { createFileRoute, Link, useParams, useNavigate } from '@tanstack/react-router'
import { useQuery, useMutation } from 'convex/react'
import { api } from '../../convex/_generated/api'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Loader2, Users, Copy, Check, BarChart3, Crown } from 'lucide-react'

export const Route = createFileRoute('/party/$partyId')({ component: PartyPage })

function PartyPage() {
  const rawParams = useParams({ from: '/party/$partyId' })
  const partyId = typeof rawParams.partyId === 'string' ? rawParams.partyId : ''
  const navigate = useNavigate()

  if (!partyId) {
    return (
      <div className="container mx-auto py-8 text-center">
        <p className="text-muted-foreground">Invalid party</p>
        <Link to="/parties" className="no-underline inline-block mt-4">
          <Button>
            Back to Parties
          </Button>
        </Link>
      </div>
    )
  }

  // Use direct API call instead of query hook to debug
  const partyData = typeof window !== 'undefined' 
    ? (window.convex ? window.convex.query(api.queries.getParty, { partyId }) : null)
    : null

  const partyQuery = useQuery(api.queries.getParty, { partyId: partyId as any })
  const partyScoresQuery = useQuery(api.queries.getPartyScores, { partyId: partyId as any })
  const partyStatusQuery = useQuery(api.queries.getPartyBallotStatus, { partyId: partyId as any })
  const user = useQuery(api.auth.getUser)
  const ballotTemplates = useQuery(api.queries.getBallotTemplates)
  const updateParty = useMutation(api.mutations.updateParty)
  const deleteParty = useMutation(api.mutations.deleteParty)
  const [manageOpen, setManageOpen] = useState(false)
  const [editName, setEditName] = useState('')
  const [editTemplateId, setEditTemplateId] = useState('')

  if (!partyQuery || !partyScoresQuery || !partyStatusQuery) {
    return (
      <div className="container mx-auto py-8 text-center">
        <Loader2 className="h-8 w-8 animate-spin mx-auto" />
        <p className="mt-2 text-muted-foreground">Loading...</p>
      </div>
    )
  }

  if (!partyQuery) {
    return (
      <div className="container mx-auto py-8 text-center">
        <p className="text-muted-foreground">Party not found</p>
        <Link to="/parties" className="no-underline inline-block mt-4">
          <Button>
            Back to Parties
          </Button>
        </Link>
      </div>
    )
  }

  const host = partyQuery.members?.find((m: any) => m.role === 'owner')
  const isOwner = !!user && partyQuery.createdBy === user._id

  const copyInviteCode = () => {
    navigator.clipboard.writeText(partyQuery.inviteCode)
  }

  const openManage = () => {
    setEditName(partyQuery.name)
    setEditTemplateId(partyQuery.ballotTemplateId || '')
    setManageOpen((v) => !v)
  }

  const handleSaveParty = async () => {
    try {
      await updateParty({
        partyId: partyId as any,
        name: editName,
        ballotTemplateId: editTemplateId ? (editTemplateId as any) : undefined,
      })
      setManageOpen(false)
    } catch (error: any) {
      alert(error?.message || 'Failed to update party')
    }
  }

  const handleDeleteParty = async () => {
    const ok = confirm(`Delete party "${partyQuery.name}"? This removes members and ballots.`)
    if (!ok) return
    try {
      await deleteParty({ partyId: partyId as any })
      navigate('/parties')
    } catch (error: any) {
      alert(error?.message || 'Failed to delete party')
    }
  }

  return (
    <div className="container mx-auto px-4 py-6 md:py-8 max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold">🎉 {partyQuery.name}</h1>
          <div className="flex items-center gap-2 mt-1">
            <Badge variant="secondary">
              <Users className="w-3 h-3 mr-1" />
              {partyQuery.memberCount} members
            </Badge>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {isOwner && (
            <Button variant="outline" type="button" onClick={openManage}>
              Manage ▾
            </Button>
          )}
          <Link to="/parties" className="no-underline">
            <Button variant="outline">
              All Parties
            </Button>
          </Link>
        </div>
      </div>

      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Invite Code</p>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-mono font-bold tracking-wider">
                  {partyQuery.inviteCode}
                </span>
                <Button variant="ghost" size="sm" onClick={copyInviteCode}>
                  <Copy className="w-4 h-4" />
                </Button>
              </div>
              {partyQuery.ballotTemplateName && (
                <p className="text-xs text-muted-foreground mt-2">Type: {partyQuery.ballotTemplateName}</p>
              )}
            </div>
            <Link to="/ballot" search={{ party: partyId }} className="no-underline">
              <Button>
                Fill Out Ballot
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      {isOwner && manageOpen && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Manage Party</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="partyNameEdit">Party Name</Label>
              <Input
                id="partyNameEdit"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="partyTemplateEdit">Party Type</Label>
              <select
                id="partyTemplateEdit"
                className="mt-1 w-full p-2 border rounded bg-white"
                value={editTemplateId}
                onChange={(e) => setEditTemplateId(e.target.value)}
              >
                {(ballotTemplates || []).map((template: any) => (
                  <option key={template._id} value={template._id}>
                    {template.name}
                  </option>
                ))}
              </select>
              <p className="text-xs text-muted-foreground mt-1">
                Template can only be changed before anyone submits a ballot.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button onClick={handleSaveParty}>Save Changes</Button>
              <Button variant="outline" onClick={() => setManageOpen(false)}>Close</Button>
              <Button variant="destructive" onClick={handleDeleteParty}>Delete Party</Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="members">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="members">Members</TabsTrigger>
          <TabsTrigger value="results">Live Results</TabsTrigger>
        </TabsList>

        <TabsContent value="members" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                Party Members ({partyQuery.members?.length || 0})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {partyQuery.members?.map((member: any) => (
                <div 
                  key={member.userId}
                  className="flex items-center justify-between py-3 px-3 bg-muted/50 rounded-lg mb-2"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                      member.role === 'owner' 
                        ? 'bg-yellow-100 text-yellow-700' 
                        : 'bg-primary/10 text-primary'
                    }`}>
                      {member.role === 'owner' ? (
                        <Crown className="w-5 h-5" />
                      ) : (
                        member.name?.charAt(0).toUpperCase()
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{member.name}</span>
                        {member.role === 'owner' && (
                          <Badge variant="secondary" className="text-xs">Host</Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="results" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5" />
                Live Results
              </CardTitle>
            </CardHeader>
            <CardContent>
              {/* Ballot Status Section */}
              <div className="mb-6">
                <h3 className="text-sm font-medium text-muted-foreground mb-3">
                  Ballots Submitted ({partyStatusQuery?.length || 0})
                </h3>
                {partyStatusQuery && partyStatusQuery.length > 0 ? (
                  <div className="space-y-2">
                    {partyStatusQuery.map((status: any) => (
                      <div 
                        key={status.userId}
                        className="flex items-center justify-between py-2 px-3 bg-muted/30 rounded-lg"
                      >
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                            <span className="text-sm font-medium">
                              {status.name.charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <span>{status.name}</span>
                        </div>
                        <Badge variant="outline">
                          {status.ballotCount} / 20 categories
                        </Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    No ballots submitted yet. Be the first!
                  </p>
                )}
              </div>

              {/* Scores Section */}
              <div>
                <h3 className="text-sm font-medium text-muted-foreground mb-3">
                  Points (after winners revealed)
                </h3>
                {partyScoresQuery.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    Points will appear here once category winners are revealed.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {partyScoresQuery.map((score: any, index: number) => (
                      <div 
                        key={score.userId}
                        className="flex items-center justify-between py-3 px-3 bg-muted/50 rounded-lg"
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                            index === 0 ? 'bg-yellow-100 text-yellow-700' : 
                            index === 1 ? 'bg-gray-100 text-gray-700' :
                            index === 2 ? 'bg-orange-100 text-orange-700' :
                            'bg-muted text-muted-foreground'
                          }`}>
                            {index + 1}
                          </div>
                          <span className="font-medium">{score.name}</span>
                        </div>
                        <span className="text-xl font-bold">{score.totalPoints} pts</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default PartyPage
