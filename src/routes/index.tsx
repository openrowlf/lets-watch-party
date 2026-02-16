import { createFileRoute, Link } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { PartyPopper, Users, CheckSquare } from 'lucide-react'

export const Route = createFileRoute('/')({ component: Home })

function Home() {
  return (
    <div className="container mx-auto px-4 py-16 max-w-md">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold mb-2">🎬 LetsWatch Party</h1>
        <p className="text-muted-foreground">
          Watch together, vote together
        </p>
      </div>

      <div className="space-y-4">
        <Link href="/ballot" className="block">
          <Card className="cursor-pointer hover:shadow-md transition-shadow">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <CheckSquare className="w-6 h-6 text-primary" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold">Fill Out Ballot</h3>
                <p className="text-sm text-muted-foreground">Make your predictions</p>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/parties" className="block">
          <Card className="cursor-pointer hover:shadow-md transition-shadow">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center">
                <PartyPopper className="w-6 h-6 text-green-600" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold">My Parties</h3>
                <p className="text-sm text-muted-foreground">Create or join a party</p>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/ballots" className="block">
          <Card className="cursor-pointer hover:shadow-md transition-shadow">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/20 flex items-center justify-center">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold">All Ballots</h3>
                <p className="text-sm text-muted-foreground">See everyone's picks</p>
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>
    </div>
  )
}
