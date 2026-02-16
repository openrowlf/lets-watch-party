import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useQuery } from 'convex/react'
import { api } from '../../convex/_generated/api'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Loader2, FileText, Edit2, Clock } from 'lucide-react'

export const Route = createFileRoute('/ballots')({ component: BallotsPage })

function BallotsPage() {
  const navigate = useNavigate()
  const myBallots = useQuery(api.queries.getMyBallotsSummary)

  if (!myBallots) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <Loader2 className="h-8 w-8 animate-spin mx-auto" />
        <p className="mt-2 text-muted-foreground">Loading your ballots...</p>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-6 md:py-8 max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">📋 My Ballots</h1>
        <Button variant="outline" onClick={() => navigate('/parties')}>
          Parties
        </Button>
      </div>

      {myBallots.length === 0 ? (
        <Card className="p-8 text-center">
          <FileText className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No party ballots yet</h3>
          <p className="text-muted-foreground mb-4">Create or join a party to start a ballot.</p>
          <Button onClick={() => navigate('/parties')}>Go to Parties</Button>
        </Card>
      ) : (
        <div className="space-y-4">
          {myBallots.map((ballot: any) => (
            <Card key={ballot.partyId} className="overflow-hidden">
              <CardContent className="p-4 md:p-5 flex items-center justify-between gap-4">
                <div>
                  <h3 className="font-semibold text-lg">{ballot.partyName}</h3>
                  <div className="flex flex-wrap items-center gap-2 mt-1">
                    <Badge variant="secondary">
                      {ballot.completed} / {ballot.totalCategories} categories
                    </Badge>
                    {ballot.templateName && <Badge variant="outline">{ballot.templateName}</Badge>}
                    <span className="text-xs text-muted-foreground inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      Updated {new Date(ballot.lastUpdatedAt).toLocaleString()}
                    </span>
                  </div>
                </div>

                <Link to="/ballot" search={{ party: ballot.partyId }} className="no-underline">
                  <Button>
                    <Edit2 className="w-4 h-4 mr-2" />
                    View / Edit
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
