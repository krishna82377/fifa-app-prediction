import { useParams } from "react-router-dom"
import { CalendarDays, CircleAlert, MapPin } from "lucide-react"

import { getMatch, getPrediction } from "@/api/matches"
import type { Result, TeamSummary } from "@/api/types"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import FactorList from "@/components/FactorList"
import WinBar from "@/components/WinBar"
import { usePredictions } from "@/hooks/PredictionsProvider"
import { useFetch } from "@/hooks/useFetch"

const kickoffFormatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: "long",
  timeStyle: "short",
})

const OUTCOMES: { value: Result; label: string }[] = [
  { value: "home", label: "Home" },
  { value: "draw", label: "Draw" },
  { value: "away", label: "Away" },
]

function TeamSide({ team }: { team: TeamSummary }) {
  return (
    <div className="flex flex-col items-center gap-2 text-center">
      <Avatar className="size-16">
        <AvatarImage src={team.crest} alt={team.name} />
        <AvatarFallback
          className="font-semibold text-foreground"
          style={{ backgroundColor: team.color }}
        >
          {team.monogram}
        </AvatarFallback>
      </Avatar>
      <span className="text-sm font-semibold leading-tight">{team.name}</span>
    </div>
  )
}

function MatchDetailSkeleton() {
  return (
    <div className="mx-auto max-w-2xl">
      <Card className="gap-4 py-6">
        <CardHeader className="flex flex-col items-center gap-3 text-center">
          <div className="flex items-center gap-2">
            <Skeleton className="h-5 w-16" />
            <Skeleton className="h-5 w-16" />
          </div>
          <div className="flex items-center gap-6">
            <div className="flex flex-col items-center gap-2">
              <Skeleton className="size-16 rounded-full" />
              <Skeleton className="h-4 w-20" />
            </div>
            <div className="flex min-w-20 flex-col items-center gap-2">
              <Skeleton className="h-6 w-16" />
              <Skeleton className="h-3 w-20" />
            </div>
            <div className="flex flex-col items-center gap-2">
              <Skeleton className="size-16 rounded-full" />
              <Skeleton className="h-4 w-20" />
            </div>
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 px-6">
          <Skeleton className="h-10 w-full" />
          <div className="flex flex-col gap-2">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-4 w-3/5" />
          </div>
          <Skeleton className="h-16 w-full rounded-lg" />
          <div className="grid grid-cols-3 gap-2">
            <Skeleton className="h-9 w-full rounded-md" />
            <Skeleton className="h-9 w-full rounded-md" />
            <Skeleton className="h-9 w-full rounded-md" />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function MatchDetail() {
  const { id } = useParams<{ id: string }>()
  const { save, remove, pickFor } = usePredictions()

  const { data, status, error, reload } = useFetch(
    () => {
      if (!id) return Promise.reject(new Error("No match id"))
      return Promise.all([getMatch(id), getPrediction(id)]).then(
        ([matchData, predictionData]) => ({
          match: matchData,
          prediction: predictionData,
        }),
      )
    },
    [id],
  )

  if (!id) {
    return (
      <div className="mx-auto max-w-md">
        <Alert variant="destructive">
          <CircleAlert className="size-4" />
          <AlertTitle>Match not found</AlertTitle>
          <AlertDescription>No match id was provided.</AlertDescription>
        </Alert>
      </div>
    )
  }

  if (status === "loading") {
    return <MatchDetailSkeleton />
  }

  if (status === "error" || !data) {
    return (
      <div className="mx-auto max-w-md">
        <Alert variant="destructive">
          <CircleAlert className="size-4" />
          <AlertTitle>Match not found</AlertTitle>
          <AlertDescription>
            {error?.message ?? `No match with id "${id}"`}
          </AlertDescription>
        </Alert>
        <Button className="mt-4 w-full" variant="outline" onClick={reload}>
          Retry
        </Button>
      </div>
    )
  }

  const { match, prediction } = data
  const pick = prediction?.pick ?? match.model.pick
  const saved = pickFor(match.id)
  const kickoff = new Date(match.kickoff)

  return (
    <div className="mx-auto max-w-2xl">
      <Card className="gap-4 py-6">
        <CardHeader className="flex flex-col items-center gap-3 text-center">
          <div className="flex items-center gap-2">
            <Badge variant="outline">{match.league}</Badge>
            <Badge variant="secondary">{match.status}</Badge>
          </div>
          <div className="flex w-full items-center justify-center gap-6">
            <TeamSide team={match.home} />
            <div className="flex min-w-20 flex-col items-center gap-1">
              {match.status === "finished" ? (
                <>
                  <span className="text-3xl font-bold">
                    {match.score?.home} – {match.score?.away}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {match.result === "home"
                      ? "Home win"
                      : match.result === "away"
                        ? "Away win"
                        : "Draw"}
                  </span>
                </>
              ) : (
                <>
                  <Badge>
                    {pick === "home"
                      ? match.home.short
                      : pick === "away"
                        ? match.away.short
                        : "Draw"}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {match.model.confidence} confidence
                  </span>
                </>
              )}
            </div>
            <TeamSide team={match.away} />
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 px-6">
          <Separator />
          <div className="flex flex-col gap-2 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <MapPin className="size-4" />
              {match.venue}
            </div>
            <div className="flex items-center gap-2">
              <CalendarDays className="size-4" />
              {kickoffFormatter.format(kickoff)} · {match.stage}
            </div>
          </div>
          <Separator />
          <div className="rounded-lg bg-muted p-4 text-sm leading-relaxed">
            {prediction?.rationale}
          </div>
          {prediction && (
            <>
              <Separator />
              <Card className="gap-3 py-4">
                <CardHeader className="px-4">
                  <h2 className="text-sm font-semibold">Win probabilities</h2>
                </CardHeader>
                <CardContent className="px-4">
                  <WinBar probabilities={prediction.probabilities} />
                </CardContent>
              </Card>
              <div className="grid gap-4 sm:grid-cols-2">
                <Card className="gap-3 py-4">
                  <CardHeader className="px-4">
                    <h2 className="text-sm font-semibold">Expected goals</h2>
                  </CardHeader>
                  <CardContent className="flex items-center justify-center gap-2 px-4">
                    <span className="text-sm font-medium">
                      {match.home.short}
                    </span>
                    <span className="text-2xl font-bold">
                      {prediction.expectedGoals.home.toFixed(1)}
                    </span>
                    <span className="text-muted-foreground">–</span>
                    <span className="text-2xl font-bold">
                      {prediction.expectedGoals.away.toFixed(1)}
                    </span>
                    <span className="text-sm font-medium">
                      {match.away.short}
                    </span>
                  </CardContent>
                </Card>
                <Card className="gap-3 py-4">
                  <CardHeader className="px-4">
                    <h2 className="text-sm font-semibold">Predicted scoreline</h2>
                  </CardHeader>
                  <CardContent className="flex items-center justify-center gap-2 px-4">
                    <span className="text-sm font-medium">
                      {match.home.short}
                    </span>
                    <span className="text-2xl font-bold">
                      {prediction.scoreline.home}
                    </span>
                    <span className="text-muted-foreground">–</span>
                    <span className="text-2xl font-bold">
                      {prediction.scoreline.away}
                    </span>
                    <span className="text-sm font-medium">
                      {match.away.short}
                    </span>
                  </CardContent>
                </Card>
              </div>
              <Card className="gap-3 py-4">
                <CardHeader className="px-4">
                  <h2 className="text-sm font-semibold">Match factors</h2>
                </CardHeader>
                <CardContent className="px-4">
                  <FactorList factors={prediction.factors} />
                </CardContent>
              </Card>
            </>
          )}
          <Separator />
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Your call</span>
              {saved && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => remove(match.id)}
                >
                  Remove
                </Button>
              )}
            </div>
            <div className="grid grid-cols-3 gap-2">
              {OUTCOMES.map(({ value, label }) => (
                <Button
                  key={value}
                  variant={saved?.pick === value ? "default" : "outline"}
                  onClick={() =>
                    save({
                      matchId: match.id,
                      pick: value,
                      modelPick: match.model.pick,
                      savedAt: new Date().toISOString(),
                    })
                  }
                >
                  {label}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default MatchDetail
