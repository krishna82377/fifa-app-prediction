import { useMemo } from "react"
import { Link, useSearchParams } from "react-router-dom"

import { getMatches } from "@/api/matches"
import EmptyState from "@/components/EmptyState"
import ErrorState from "@/components/ErrorState"
import MatchCard from "@/components/MatchCard"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { useFetch } from "@/hooks/useFetch"

const STATUSES = ["upcoming", "finished"]
const CONFIDENCE_RANK = { high: 3, medium: 2, low: 1 }

function confidenceRank(confidence) {
  return CONFIDENCE_RANK[confidence] ?? 0
}

function MatchListSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <Card key={i} className="gap-3 py-4">
          <CardHeader className="flex flex-row items-center justify-between gap-2 px-4">
            <Skeleton className="h-5 w-16" />
            <Skeleton className="h-4 w-24" />
          </CardHeader>
          <CardContent className="flex items-center justify-center gap-4 px-4">
            <div className="flex flex-col items-center gap-2">
              <Skeleton className="size-12 rounded-full" />
              <Skeleton className="h-3 w-14" />
            </div>
            <div className="flex min-w-20 flex-col items-center gap-2">
              <Skeleton className="h-6 w-16" />
              <Skeleton className="h-3 w-20" />
            </div>
            <div className="flex flex-col items-center gap-2">
              <Skeleton className="size-12 rounded-full" />
              <Skeleton className="h-3 w-14" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

function Matches() {
  const [searchParams, setSearchParams] = useSearchParams()
  const league = searchParams.get("league") ?? "all"
  const status = searchParams.get("status") ?? "all"
  const q = searchParams.get("q") ?? ""
  const sort = searchParams.get("sort") ?? "kickoff"

  const { data, status: fetchStatus, error, reload } = useFetch(getMatches, [])

  const matches = useMemo(() => {
    let visible = data?.matches ?? []

    if (league !== "all") {
      visible = visible.filter((match) => match.league === league)
    }

    if (status !== "all") {
      visible = visible.filter((match) => match.status === status)
    }

    if (q) {
      const needle = q.toLowerCase()
      visible = visible.filter(
        (match) =>
          match.home.name.toLowerCase().includes(needle) ||
          match.away.name.toLowerCase().includes(needle) ||
          match.league.toLowerCase().includes(needle),
      )
    }

    return [...visible].sort((a, b) => {
      if (sort === "confidence") {
        return (
          confidenceRank(b.model.confidence) -
          confidenceRank(a.model.confidence)
        )
      }
      return new Date(a.kickoff).getTime() - new Date(b.kickoff).getTime()
    })
  }, [data, league, status, q, sort])

  const leagues = data?.leagues ?? []

  function setParam(key, value) {
    const next = new URLSearchParams(searchParams)
    if (value === "all" || value === "") {
      next.delete(key)
    } else {
      next.set(key, value)
    }
    setSearchParams(next)
  }

  if (fetchStatus === "loading") {
    return <MatchListSkeleton />
  }

  if (fetchStatus === "error") {
    return (
      <ErrorState
        title="Couldn't load matches"
        message={error?.message}
        onRetry={reload}
      />
    )
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <Select value={league} onValueChange={(value) => setParam("league", value)}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="League" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All leagues</SelectItem>
            {leagues.map((l) => (
              <SelectItem key={l} value={l}>
                {l}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={status} onValueChange={(value) => setParam("status", value)}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {STATUSES.map((s) => (
              <SelectItem key={s} value={s}>
                {s[0].toUpperCase() + s.slice(1)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={sort} onValueChange={(value) => setParam("sort", value)}>
          <SelectTrigger className="w-44">
            <SelectValue placeholder="Sort" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="kickoff">Kickoff</SelectItem>
            <SelectItem value="confidence">Model confidence</SelectItem>
          </SelectContent>
        </Select>

        <Input
          className="max-w-xs"
          placeholder="Search teams or leagues..."
          value={q}
          onChange={(e) => setParam("q", e.target.value)}
        />
      </div>

      {matches.length === 0 ? (
        <EmptyState
          title="No matches match your filters"
          description="Try adjusting your filters or search."
        />
      ) : (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {matches.map((match) => (
            <Link
              key={match.id}
              to={`/match/${match.id}`}
              className="group block"
            >
              <MatchCard match={match} />
            </Link>
          ))}
        </div>
      )}
    </>
  )
}

export default Matches
