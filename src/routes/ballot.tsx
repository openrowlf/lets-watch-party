import { useState, useEffect } from 'react'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useQuery, useMutation } from 'convex/react'
import { api } from '../../convex/_generated/api'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'
import { Loader2, Edit2, ChevronDown, Check, ArrowLeft } from 'lucide-react'

export const Route = createFileRoute('/ballot')({ component: BallotPage })

function BallotPage() {
  const navigate = useNavigate()
  
  // Get partyId from URL search params
  const getPartyId = () => {
    if (typeof window === 'undefined') return undefined
    const params = new URLSearchParams(window.location.search)
    return params.get('party') || undefined
  }
  const partyId = getPartyId()
  
  const partyCategoriesQuery = useQuery(
    api.queries.getPartyBallotCategories,
    partyId ? { partyId: partyId as any } : 'skip'
  )
  const winnersQuery = useQuery(api.queries.getWinners)
  const userBallotQuery = useQuery(
    api.queries.getMyPartyBallot,
    partyId ? { partyId: partyId as any } : 'skip'
  )
  const submitBallot = useMutation(api.mutations.submitBallot)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [selectedVotes, setSelectedVotes] = useState<Record<string, { nomineeId: string; points: number }>>({})
  const [expandedCard, setExpandedCard] = useState<string | null>(null)
  const [closingCard, setClosingCard] = useState<string | null>(null)
  const [isBallotSubmitted, setIsBallotSubmitted] = useState(false)

  const categories = partyCategoriesQuery
  const winners = winnersQuery

  const categoriesLength = categories?.length ?? 20
  const allPointValues = Array.from({ length: categoriesLength }, (_, i) => i + 1)

  // Build map of point -> categoryId for quick lookup
  const pointToCategoryMap: Record<number, string> = {}
  for (const [catId, vote] of Object.entries(selectedVotes)) {
    if (vote?.points) {
      pointToCategoryMap[vote.points] = catId
    }
  }

  const getPointStatus = (point: number, categoryId: string) => {
    const currentVote = selectedVotes[categoryId]
    if (currentVote?.points === point) return 'current'
    if (pointToCategoryMap[point]) return 'used'
    return 'available'
  }

  useEffect(() => {
    if (!categories || expandedCard !== null) return
    
    const firstIncomplete = categories.find(cat => !selectedVotes[cat._id]?.points)
    if (firstIncomplete) {
      setExpandedCard(firstIncomplete._id)
    }
  }, [categories, expandedCard, selectedVotes])

  // Load saved ballot from database
  useEffect(() => {
    if (userBallotQuery && userBallotQuery !== 'skip' && !userBallotQuery._isFake && Object.keys(userBallotQuery || {}).length > 0) {
      const savedVotes: Record<string, { nomineeId: string; points: number }> = {}
      for (const [categoryId, vote] of Object.entries(userBallotQuery)) {
        savedVotes[categoryId] = { nomineeId: (vote as any).nomineeId, points: (vote as any).points }
      }
      setSelectedVotes(savedVotes)
      if (Object.keys(savedVotes).length > 0) {
        setIsBallotSubmitted(true)
      }
    }
  }, [userBallotQuery])

  if (!partyId) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <p className="text-muted-foreground mb-4">Ballots are now tied to parties.</p>
        <Link to="/ballots" className="no-underline inline-block">
          <Button>Go to My Ballots</Button>
        </Link>
      </div>
    )
  }

  if (!categories) {
    return (
      <div className="container mx-auto py-8 text-center">
        <Loader2 className="h-8 w-8 animate-spin mx-auto" />
        <p className="mt-2 text-muted-foreground">Loading ballot...</p>
      </div>
    )
  }

  const handleVoteSelect = (categoryId: string, nomineeId: string) => {
    setSelectedVotes(prev => ({
      ...prev,
      [categoryId]: { ...prev[categoryId], nomineeId }
    }))
  }

  const handlePointAssign = (categoryId: string, points: number) => {
    setSelectedVotes(prev => {
      const newVotes = { ...prev }

      // If this point is already used by another category, remove it from that category
      const existingCategoryId = pointToCategoryMap[points]
      if (existingCategoryId && existingCategoryId !== categoryId) {
        const existingVote = newVotes[existingCategoryId]
        if (existingVote) {
          newVotes[existingCategoryId] = { ...existingVote, points: 0 as any }
          if (!existingVote.nomineeId) {
            delete newVotes[existingCategoryId]
          }
        }
      }

      // Set the new point for this category
      newVotes[categoryId] = { ...newVotes[categoryId], points }

      return newVotes
    })
    setExpandedCard(null)

    const currentIndex = categories.findIndex(c => c._id === categoryId)
    const nextCategories = categories.slice(currentIndex + 1)
    const nextIncomplete = nextCategories.find(cat => !selectedVotes[cat._id]?.points)

    if (nextIncomplete) {
      setTimeout(() => setExpandedCard(nextIncomplete._id), 100)
    }
  }

  const handleEditPoints = (e: React.MouseEvent, categoryId: string) => {
    e.stopPropagation()
    setExpandedCard(categoryId)
  }

  const handleCardClick = (categoryId: string) => {
    if (expandedCard === categoryId) {
      // Start closing animation
      setClosingCard(categoryId)
      setExpandedCard(null)
      // Remove closing state after animation
      setTimeout(() => setClosingCard(null), 150)
    } else {
      setExpandedCard(categoryId)
    }
  }

  const handleSubmit = async () => {
    setIsSubmitting(true)
    try {
      const votes = Object.entries(selectedVotes).map(([categoryId, vote]) => ({
        categoryId: categoryId as any,
        nomineeId: vote.nomineeId as any,
        points: vote.points,
      }))
      
      await submitBallot({ votes, partyId: partyId as any })
      setIsBallotSubmitted(true)
      alert('Ballot submitted successfully!')
    } catch (error: any) {
      console.error('Failed to submit ballot:', error)
      alert('Failed to submit ballot. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const completedCategories = Object.values(selectedVotes).filter(v => v.nomineeId && v.points).length

  return (
    <div className="container mx-auto px-4 py-6 md:py-8 max-w-4xl">
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur pb-4 mb-6 border-b">
        <div className="flex items-center justify-between">
          <div>
            {partyId && (
              <Link to="/party/$partyId" params={{ partyId: partyId as any }} className="no-underline inline-block mb-2">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="pl-0 hover:pl-0 hover:bg-transparent"
                >
                  <ArrowLeft className="w-4 h-4 mr-1" />
                  Back to Party
                </Button>
              </Link>
            )}
            <h1 className="text-3xl font-bold">
              {isBallotSubmitted ? '📋 My Ballot' : '🎬 LetsWatch Party'}
            </h1>
            <p className="text-muted-foreground mt-1">
              {isBallotSubmitted 
                ? `${completedCategories} / ${categories.length} categories submitted`
                : `${completedCategories} / ${categories.length} categories complete`
              }
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="text-sm">
              {categories.length} Categories
            </Badge>
            <Button variant="ghost" size="sm" onClick={() => navigate('/ballots')}>
              My Ballots
            </Button>
            {isBallotSubmitted && (
              <Button variant="outline" size="sm" onClick={() => setIsBallotSubmitted(false)}>
                <Edit2 className="w-3 h-3 mr-1" />
                Edit Ballot
              </Button>
            )}
          </div>
        </div>
        
        {!isBallotSubmitted && (
          <div className="w-full bg-muted rounded-full h-2 mt-4 overflow-hidden">
            <div 
              className="bg-primary h-2 rounded-full transition-all duration-300"
              style={{ width: `${(completedCategories / categories.length) * 100}%` }}
            />
          </div>
        )}
      </div>
      
      {winners && winners.length > 0 && (
        <Card className="mb-8 bg-muted/50 p-0">
          <CardHeader className="px-4 md:px-6 pt-4 pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              🏆 Winners Announced ({winners.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 md:p-6 pt-0">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {winners.map(w => (
                <div key={w._id} className="bg-background rounded-lg p-3 border">
                  <div className="text-sm text-muted-foreground">{w.categoryName}</div>
                  <div className="font-semibold">{w.nomineeName}</div>
                  {w.movie && w.movie !== w.nomineeName && (
                    <div className="text-sm text-muted-foreground">{w.movie}</div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="space-y-4">
        {categories.map((category, index) => {
          const vote = selectedVotes[category._id]
          const isExpanded = expandedCard === category._id
          const nominee = vote?.nomineeId 
            ? category.nominees.find((n: any) => n._id === vote.nomineeId) 
            : null
          const isComplete = vote?.nomineeId && vote?.points

          return (
            <Card 
              key={category._id} 
              className={`
                p-0
                cursor-pointer
                ${isExpanded ? '' : 'hover:shadow-md'}
                transition-shadow duration-200
              `}
              onClick={() => handleCardClick(category._id)}
            >
              <div className={`${isComplete ? 'pb-0' : ''}`}>
                <CardHeader className="pb-0 px-3 md:px-6 pt-2 md:pt-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3 flex-wrap">
                      <Badge variant="outline" className="text-muted-foreground">
                        #{index + 1}
                      </Badge>
                      <CardTitle className="text-lg md:text-xl">{category.name}</CardTitle>
                      {nominee && (
                        <Badge variant="secondary" className="ml-2">
                          <Check className="w-3 h-3 mr-1" />
                          {nominee.name}
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-1 md:gap-2">
                      {!isComplete && (
                        <Badge variant="secondary">
                          {nominee ? 'Assign your points' : 'Pick your winner'}
                        </Badge>
                      )}
                      {vote?.points ? (
                        <button
                          onClick={(e) => handleEditPoints(e, category._id)}
                          className="inline-flex items-center gap-1 rounded-full bg-primary text-primary-foreground px-3 py-1 text-sm font-medium hover:bg-primary/80 cursor-pointer transition-colors"
                        >
                          {vote.points} pts
                          <Edit2 className="w-3 h-3" />
                        </button>
                      ) : null}
                      <ChevronDown 
                        className={`w-5 h-5 text-muted-foreground transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`} 
                      />
                    </div>
                  </div>
                </CardHeader>
              </div>
              
              {(isExpanded || closingCard === category._id) && (
                <CardContent onClick={(e) => e.stopPropagation()} className={`p-2 md:p-6 pt-0 ${closingCard === category._id ? 'animate-fadeOut' : 'animate-fadeIn'}`}>
                  <RadioGroup 
                    value={vote?.nomineeId}
                    onValueChange={(value) => handleVoteSelect(category._id, value)}
                    className="space-y-1 md:space-y-2"
                  >
                    {category.nominees.map((nominee: any) => (
                      <label
                        key={nominee._id}
                        className={`
                          flex items-center gap-3 rounded-lg border p-1.5 md:p-3 transition-colors
                          hover:bg-muted/50 cursor-pointer
                          ${vote?.nomineeId === nominee._id ? 'border-primary bg-primary/5' : ''}
                        `}
                      >
                        <RadioGroupItem value={nominee._id} />
                        <div className="flex-1">
                          <div className="font-medium">{nominee.name}</div>
                          {nominee.movie && nominee.movie !== nominee.name && (
                            <div className="text-sm text-muted-foreground">{nominee.movie}</div>
                          )}
                        </div>
                      </label>
                    ))}
                  </RadioGroup>

                  {vote?.nomineeId && (
                    <div className="mt-3 p-3 md:p-4 bg-muted rounded-lg animate-fadeIn">
                      <p className="text-sm font-medium mb-3">
                        Assign points: tap to change (used values will swap)
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {allPointValues.map(point => {
                          const status = getPointStatus(point, category._id)
                          return (
                            <button
                              key={point}
                              onClick={() => handlePointAssign(category._id, point)}
                              className={`w-10 h-10 rounded-full border-2 flex items-center justify-center font-medium transition-all cursor-pointer ${
                                status === 'current'
                                  ? 'border-primary bg-primary text-primary-foreground shadow-md'
                                  : status === 'used'
                                  ? 'border-border bg-background/50 text-muted-foreground opacity-50 hover:opacity-100 hover:border-primary'
                                  : 'border-border hover:border-primary hover:bg-primary/10'
                              }`}
                            >
                              {point}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )}
                </CardContent>
              )}
            </Card>
          )
        })}
      </div>

      {!isBallotSubmitted ? (
        <div className="mt-8 flex justify-center">
          <Button 
            size="lg" 
            className="px-8"
            disabled={completedCategories < categories.length || isSubmitting}
            onClick={handleSubmit}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Submitting...
              </>
            ) : (
              'Submit Ballot'
            )}
          </Button>
        </div>
      ) : (
        <div className="mt-8 text-center">
          <div className="inline-flex items-center gap-2 text-green-600 font-medium">
            <Check className="w-5 h-5" />
            Ballot locked in! Click "Edit Ballot" above to make changes.
          </div>
        </div>
      )}
    </div>
  )
}

export default BallotPage
