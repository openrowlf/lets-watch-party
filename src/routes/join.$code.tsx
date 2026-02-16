import { useState, useEffect } from 'react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useMutation } from 'convex/react'
import { api } from '../../convex/_generated/api'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Loader2, Users, ArrowRight } from 'lucide-react'

export const Route = createFileRoute('/join/$code')({ component: JoinPage })

function JoinPage() {
  const navigate = useNavigate()
  const joinParty = useMutation(api.mutations.joinParty)
  const getOrCreateUser = useMutation(api.mutations.getOrCreateUser)
  
  const [isJoining, setIsJoining] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [code, setCode] = useState<string>('')
  const [name, setName] = useState<string>('')
  const [step, setStep] = useState<'name' | 'joining'>('name')
  const [userId, setUserId] = useState<string | null>(null)

  // Get code from URL path
  useEffect(() => {
    const pathParts = window.location.pathname.split('/')
    const codePart = pathParts[pathParts.length - 1]
    if (codePart && codePart.length === 6) {
      setCode(codePart)
    }
  }, [])

  // Check for existing user
  useEffect(() => {
    const savedName = localStorage.getItem('watchparty_name')
    const savedUserId = localStorage.getItem('watchparty_userId')
    if (savedName && savedUserId) {
      setName(savedName)
      setUserId(savedUserId)
      setStep('joining')
    }
  }, [])

  const handleSetName = async () => {
    if (!name.trim()) {
      setError('Please enter your name')
      return
    }

    try {
      const newUserId = await getOrCreateUser({ name: name.trim() })
      localStorage.setItem('watchparty_name', name.trim())
      localStorage.setItem('watchparty_userId', newUserId)
      setUserId(newUserId)
      setStep('joining')
    } catch (err: any) {
      setError(err.message || 'Failed to create user')
    }
  }

  const handleJoin = async () => {
    if (!code) {
      setError('Invalid invite link')
      return
    }
    
    setIsJoining(true)
    setError(null)
    
    try {
      const result = await joinParty({ 
        inviteCode: code,
        userId: userId || undefined
      })
      if (result.alreadyMember) {
        navigate(`/party/${result.partyId}`)
      } else {
        navigate(`/party/${result.partyId}`)
      }
    } catch (err: any) {
      setError(err.message || 'Failed to join party')
    } finally {
      setIsJoining(false)
    }
  }

  // Name step
  if (step === 'name') {
    return (
      <div className="container mx-auto px-4 py-6 md:py-8 max-w-md">
        <Card className="text-center">
          <CardHeader className="pb-2">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <Users className="w-8 h-8 text-primary" />
            </div>
            <CardTitle>Join Party</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-muted-foreground">
              What should we call you?
            </p>

            {error && (
              <div className="p-3 bg-destructive/10 text-destructive rounded-lg text-sm">
                {error}
              </div>
            )}

            <div>
              <Label htmlFor="name">Your Name</Label>
              <Input 
                id="name"
                placeholder="Enter your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1"
              />
            </div>

            <Button 
              className="w-full" 
              onClick={handleSetName}
              disabled={!name.trim()}
            >
              Continue
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Joining step
  return (
    <div className="container mx-auto px-4 py-6 md:py-8 max-w-md">
      <Card className="text-center">
        <CardHeader className="pb-2">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <Users className="w-8 h-8 text-primary" />
          </div>
          <CardTitle>Join Party</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <p className="text-muted-foreground">
              You've been invited to join a watch party!
            </p>
            <div className="mt-4 p-4 bg-muted rounded-lg">
              <p className="text-sm text-muted-foreground">Invite Code</p>
              <p className="text-2xl font-mono font-bold tracking-wider">{code || 'Loading...'}</p>
            </div>
          </div>

          {error && (
            <div className="p-3 bg-destructive/10 text-destructive rounded-lg text-sm">
              {error}
            </div>
          )}

          <div className="flex gap-3">
            <Button 
              variant="outline" 
              className="flex-1"
              onClick={() => navigate('/')}
            >
              Cancel
            </Button>
            <Button 
              className="flex-1" 
              onClick={handleJoin}
              disabled={isJoining || !code}
            >
              {isJoining ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Joining...
                </>
              ) : (
                <>
                  Join Party
                  <ArrowRight className="w-4 h-4 ml-2" />
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default JoinPage
