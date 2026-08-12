import { Link } from "react-router-dom"
import { CircleAlert, Star } from "lucide-react"

import { getTeams } from "@/api/matches"
import type { Team } from "@/api/types"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { useFetch } from "@/hooks/useFetch"
import { useFavourites } from "@/state/FavouritesProvider"

function TeamCard({ team }: { team: Team }) {
  const { toggle, isFavourite } = useFavourites()
  const favourited = isFavourite(team.id)

  return (
    <Card className="gap-3 py-4 transition-all duration-200 group-hover:border-ring group-hover:shadow-md">
      <CardHeader className="flex flex-row items-center justify-between gap-2 px-4">
        <Badge variant="outline">{team.league}</Badge>
        <Button
          variant={favourited ? "default" : "outline"}
          size="icon"
          aria-label={
            favourited
              ? `Remove ${team.name} from favourites`
              : `Add ${team.name} to favourites`
          }
          onClick={(event) => {
            event.preventDefault()
            event.stopPropagation()
            toggle(team.id)
          }}
        >
          <Star className={favourited ? "fill-current" : ""} />
        </Button>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-2 px-4">
        <Avatar className="size-14">
          <AvatarImage src={team.crest} alt={team.name} />
          <AvatarFallback
            className="font-semibold text-foreground"
            style={{ backgroundColor: team.color }}
          >
            {team.monogram}
          </AvatarFallback>
        </Avatar>
        <span className="text-sm font-semibold leading-tight">{team.name}</span>
        <span className="text-xs text-muted-foreground">{team.country}</span>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span>Rating {team.rating}</span>
          <span>·</span>
          <span>Form {team.formPoints}</span>
        </div>
      </CardContent>
    </Card>
  )
}

function TeamsSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <Card key={i} className="gap-3 py-4">
          <CardHeader className="flex flex-row items-center justify-between gap-2 px-4">
            <Skeleton className="h-5 w-16" />
            <Skeleton className="size-9 rounded-md" />
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-2 px-4">
            <Skeleton className="size-14 rounded-full" />
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-3 w-20" />
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

function Teams() {
  const { data, status, error, reload } = useFetch(getTeams, [])

  const teams = data?.teams ?? []

  if (status === "loading") {
    return <TeamsSkeleton />
  }

  if (status === "error") {
    return (
      <div className="mx-auto max-w-md">
        <Alert variant="destructive">
          <CircleAlert className="size-4" />
          <AlertTitle>Couldn't load teams</AlertTitle>
          <AlertDescription>{error?.message}</AlertDescription>
        </Alert>
        <Button className="mt-4 w-full" variant="outline" onClick={reload}>
          Retry
        </Button>
      </div>
    )
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {teams.map((team) => (
        <Link key={team.id} to={`/teams/${team.id}`} className="group block">
          <TeamCard team={team} />
        </Link>
      ))}
    </div>
  )
}

export default Teams
