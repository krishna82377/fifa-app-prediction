import { useMemo } from "react"
import { Link } from "react-router-dom"
import { Trash2 } from "lucide-react"

import { getMatches } from "@/api/matches"
import EmptyState from "@/components/EmptyState"
import ErrorState from "@/components/ErrorState"
import StatTile from "@/components/StatTile"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { usePredictions } from "@/hooks/PredictionsProvider"
import { useFetch } from "@/hooks/useFetch"
import { settle, summarise } from "@/lib/scoring"

function OutcomeBadge({ outcome }) {
  if (outcome.status === "pending") {
    return <Badge variant="outline">Pending</Badge>
  }
  if (outcome.status === "hit") {
    return <Badge>Hit</Badge>
  }
  return <Badge variant="destructive">Miss</Badge>
}

function PredictionRow({ entry, onRemove }) {
  const { saved, match } = entry
  return (
    <Card className="gap-3 py-3">
      <CardContent className="flex items-center justify-between gap-3 px-4">
        <div className="flex flex-col gap-1">
          <Link
            to={`/match/${match.id}`}
            className="text-sm font-medium hover:underline"
          >
            {match.home.short} vs {match.away.short}
          </Link>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>Your call: {saved.pick}</span>
            <span>·</span>
            <span>Model: {saved.modelPick}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <OutcomeBadge outcome={entry.outcome} />
          <Button
            variant="ghost"
            size="icon"
            aria-label="Remove prediction"
            onClick={onRemove}
          >
            <Trash2 className="size-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

function PredictionsListSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <Skeleton key={i} className="h-16 w-full rounded-xl" />
      ))}
    </div>
  )
}

function MyPredictions() {
  const { predictions, remove } = usePredictions()
  const { data, status, error, reload } = useFetch(getMatches, [])

  const matchesById = useMemo(() => {
    const map = {}
    for (const match of data?.matches ?? []) map[match.id] = match
    return map
  }, [data])

  const entries = useMemo(
    () =>
      predictions
        .map((saved) => ({ saved, match: matchesById[saved.matchId] }))
        .filter((entry) => entry.match)
        .map((entry) => ({ ...entry, outcome: settle(entry.saved, entry.match) })),
    [predictions, matchesById],
  )

  const stats = useMemo(
    () => summarise(predictions, matchesById),
    [predictions, matchesById],
  )

  const byStatus = useMemo(
    () => ({
      all: entries,
      pending: entries.filter((entry) => entry.outcome.status === "pending"),
      settled: entries.filter((entry) => entry.outcome.status !== "pending"),
    }),
    [entries],
  )

  if (status === "loading") {
    return <PredictionsListSkeleton />
  }

  if (status === "error") {
    return (
      <ErrorState
        title="Couldn't load matches"
        message={error?.message}
        onRetry={reload}
      />
    )
  }

  if (predictions.length === 0) {
    return (
      <EmptyState
        title="No predictions yet"
        description="Pick a result on any match detail page to start your predictions."
      />
    )
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-4">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatTile
          label="Your hits"
          value={stats.hits}
          sub={`${stats.settled} settled`}
        />
        <StatTile
          label="Your accuracy"
          value={`${Math.round(stats.accuracy * 100)}%`}
          sub={`${stats.misses} misses`}
        />
        <StatTile
          label="Model hits"
          value={stats.modelHits}
          sub={`${stats.settled} settled`}
        />
        <StatTile
          label="Model accuracy"
          value={`${Math.round(stats.modelAccuracy * 100)}%`}
          sub={`${stats.modelMisses} misses`}
        />
      </div>

      <Tabs defaultValue="all">
        <TabsList>
          <TabsTrigger value="all">All ({byStatus.all.length})</TabsTrigger>
          <TabsTrigger value="pending">
            Pending ({byStatus.pending.length})
          </TabsTrigger>
          <TabsTrigger value="settled">
            Settled ({byStatus.settled.length})
          </TabsTrigger>
        </TabsList>

        {["all", "pending", "settled"].map((tab) => (
          <TabsContent key={tab} value={tab}>
            <div className="flex flex-col gap-4">
              {byStatus[tab].map((entry) => (
                <PredictionRow
                  key={entry.saved.matchId}
                  entry={entry}
                  onRemove={() => remove(entry.saved.matchId)}
                />
              ))}
              {byStatus[tab].length === 0 && (
                <EmptyState
                  title={`No ${tab === "all" ? "predictions" : tab} picks`}
                  description="Nothing to show here yet."
                />
              )}
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  )
}

export default MyPredictions
