import { Link, useParams } from "react-router-dom"
import { CircleAlert, MapPin, Star, UserRound } from "lucide-react"

import { getTeam } from "@/api/matches"
import type { Match } from "@/api/types"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { useFetch } from "@/hooks/useFetch"
import { useFavourites } from "@/state/FavouritesProvider"

const kickoffFormatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
  timeStyle: "short",
})

function FormBadge({ result }: { result: "W" | "D" | "L" }) {
  return (
    <Badge
      variant="secondary"
      className={
        result === "W"
          ? "bg-emerald-500 text-white"
          : result === "D"
            ? "bg-amber-500 text-white"
            : "bg-red-500 text-white"
      }
    >
      {result}
    </Badge>
  )
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="flex flex-col items-center gap-1 rounded-lg bg-muted px-3 py-2">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="text-sm font-semibold">{value}</span>
    </div>
  )
}

function OpponentMatchRow({
  match,
  teamId,
  result,
}: {
  match: Match
  teamId: string
  result: boolean
}) {
  const isHome = match.home.id === teamId
  const opponent = isHome ? match.away : match.home

  return (
    <Link
      to={`/match/${match.id}`}
      className="flex items-center justify-between gap-2 rounded-lg p-2 hover:bg-accent"
    >
      <div className="flex items-center gap-2">
        <Avatar className="size-7">
          <AvatarImage src={opponent.crest} alt={opponent.name} />
          <AvatarFallback
            className="text-[10px] font-semibold text-foreground"
            style={{ backgroundColor: opponent.color }}
          >
            {opponent.monogram}
          </AvatarFallback>
        </Avatar>
        <div className="flex flex-col">
          <span className="text-sm font-medium leading-tight">
            {isHome ? "vs" : "at"} {opponent.name}
          </span>
          <span className="text-xs text-muted-foreground">
            {kickoffFormatter.format(new Date(match.kickoff))}
          </span>
        </div>
      </div>
      {result ? (
        <span className="text-sm font-bold">
          {match.score?.home} – {match.score?.away}
        </span>
      ) : (
        <Badge>
          {match.model.pick === "home"
            ? match.home.short
            : match.model.pick === "away"
              ? match.away.short
              : "Draw"}
        </Badge>
      )}
    </Link>
  )
}

function TeamProfileSkeleton() {
  return (
    <div className="mx-auto max-w-3xl">
      <Card className="gap-4 py-6">
        <CardHeader className="flex flex-col items-center gap-3 text-center">
          <div className="flex w-full items-start justify-between px-4">
            <Skeleton className="h-5 w-16" />
            <Skeleton className="size-9 rounded-md" />
          </div>
          <Skeleton className="size-20 rounded-full" />
          <Skeleton className="h-5 w-48" />
          <Skeleton className="h-4 w-24" />
          <div className="flex items-center gap-1">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="size-6 rounded-md" />
            ))}
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 px-6">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-24 w-full" />
          <div className="flex flex-col gap-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function TeamProfile() {
  const { id } = useParams<{ id: string }>()
  const { toggle, isFavourite } = useFavourites()

  const { data: team, status, error, reload } = useFetch(
    () => {
      if (!id) return Promise.reject(new Error("No team id"))
      return getTeam(id)
    },
    [id],
  )

  if (!id) {
    return (
      <div className="mx-auto max-w-md">
        <Alert variant="destructive">
          <CircleAlert className="size-4" />
          <AlertTitle>Team not found</AlertTitle>
          <AlertDescription>No team id was provided.</AlertDescription>
        </Alert>
      </div>
    )
  }

  if (status === "loading") {
    return <TeamProfileSkeleton />
  }

  if (status === "error" || !team) {
    return (
      <div className="mx-auto max-w-md">
        <Alert variant="destructive">
          <CircleAlert className="size-4" />
          <AlertTitle>Team not found</AlertTitle>
          <AlertDescription>
            {error?.message ?? `No team with id "${id}"`}
          </AlertDescription>
        </Alert>
        <Button className="mt-4 w-full" variant="outline" onClick={reload}>
          Retry
        </Button>
      </div>
    )
  }

  const favourited = isFavourite(team.id)
  const lastSeason = team.lastSeason

  return (
    <div className="mx-auto max-w-3xl">
      <Card className="gap-4 py-6">
        <CardHeader className="flex flex-col items-center gap-3 text-center">
          <div className="flex w-full items-start justify-between px-4">
            <Badge variant="outline">{team.league}</Badge>
            <Button
              variant={favourited ? "default" : "outline"}
              size="icon"
              aria-label={
                favourited
                  ? `Remove ${team.name} from favourites`
                  : `Add ${team.name} to favourites`
              }
              onClick={() => toggle(team.id)}
            >
              <Star className={favourited ? "fill-current" : ""} />
            </Button>
          </div>
          <Avatar className="size-20">
            <AvatarImage src={team.crest} alt={team.name} />
            <AvatarFallback
              className="text-2xl font-semibold text-foreground"
              style={{ backgroundColor: team.color }}
            >
              {team.monogram}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col gap-1">
            <span className="text-xl font-bold">{team.name}</span>
            <span className="text-sm text-muted-foreground">{team.country}</span>
          </div>
          <div className="flex items-center gap-1">
            {team.form.map((result, i) => (
              <FormBadge key={i} result={result} />
            ))}
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 px-6">
          <Separator />
          <div className="grid gap-2 text-sm sm:grid-cols-3">
            <div className="flex items-center gap-2 text-muted-foreground">
              <MapPin className="size-4" />
              {team.stadium}
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <UserRound className="size-4" />
              {team.manager}
            </div>
            <div className="text-muted-foreground">Rating {team.rating}</div>
          </div>
          <Separator />
          <div>
            <h2 className="mb-2 text-sm font-semibold">Last season</h2>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              <Stat label="Position" value={lastSeason.position} />
              <Stat label="Played" value={lastSeason.played} />
              <Stat
                label="Record"
                value={`${lastSeason.won}–${lastSeason.drawn}–${lastSeason.lost}`}
              />
              <Stat label="Goals for" value={lastSeason.gf} />
              <Stat label="Goals against" value={lastSeason.ga} />
              <Stat label="Rating" value={team.rating} />
            </div>
          </div>
          <Separator />
          <div>
            <h2 className="mb-2 text-sm font-semibold">Recent results</h2>
            <div className="flex flex-col">
              {team.results.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No recent results.
                </p>
              ) : (
                team.results.map((match) => (
                  <OpponentMatchRow
                    key={match.id}
                    match={match}
                    teamId={team.id}
                    result
                  />
                ))
              )}
            </div>
          </div>
          <Separator />
          <div>
            <h2 className="mb-2 text-sm font-semibold">Upcoming fixtures</h2>
            <div className="flex flex-col">
              {team.fixtures.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No upcoming fixtures.
                </p>
              ) : (
                team.fixtures.map((match) => (
                  <OpponentMatchRow
                    key={match.id}
                    match={match}
                    teamId={team.id}
                    result={false}
                  />
                ))
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default TeamProfile
