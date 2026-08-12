import type { Match, TeamSummary } from "@/api/types"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader } from "@/components/ui/card"

const kickoffFormatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
  timeStyle: "short",
})

function TeamSide({ team }: { team: TeamSummary }) {
  return (
    <div className="flex flex-col items-center gap-2 text-center">
      <Avatar className="size-12">
        <AvatarImage src={team.crest} alt={team.name} />
        <AvatarFallback
          className="text-sm font-semibold text-foreground"
          style={{ backgroundColor: team.color }}
        >
          {team.monogram}
        </AvatarFallback>
      </Avatar>
      <span className="text-sm font-medium leading-tight">{team.name}</span>
    </div>
  )
}

function MatchCard({ match }: { match: Match }) {
  const isFinished = match.status === "finished"
  const pick = match.model.pick

  return (
    <Card className="gap-3 py-4 transition-all duration-200 group-hover:border-ring group-hover:shadow-md">
      <CardHeader className="flex flex-row items-center justify-between gap-2 px-4">
        <div className="flex items-center gap-2">
          <Badge variant="outline">{match.league}</Badge>
          <span className="text-xs text-muted-foreground">{match.stage}</span>
        </div>
        <span className="text-xs text-muted-foreground">
          {kickoffFormatter.format(new Date(match.kickoff))}
        </span>
      </CardHeader>
      <CardContent className="flex items-center justify-center gap-4 px-4">
        <TeamSide team={match.home} />
        <div className="flex min-w-20 flex-col items-center gap-1">
          {isFinished ? (
            <>
              <span className="text-2xl font-bold">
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
      </CardContent>
    </Card>
  )
}

export default MatchCard
