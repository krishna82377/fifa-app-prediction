export type Result = "home" | "draw" | "away"
export type Confidence = "high" | "medium" | "low"
export type MatchStatus = "finished" | "upcoming"

export interface TeamSummary {
  id: string
  name: string
  short: string
  monogram: string
  color: string
  crest: string
  league: string
  rating: number
  form: ("W" | "D" | "L")[]
  formPoints: number
}

export interface MatchModel {
  pick: Result
  confidence: Confidence
  probabilities: Record<Result, number>
}

export interface Match {
  id: string
  league: string
  stage: string
  kickoff: string
  venue: string
  status: MatchStatus
  score: { home: number; away: number } | null
  result: Result | null
  home: TeamSummary
  away: TeamSummary
  model: MatchModel
}

export interface MatchesResponse {
  count: number
  leagues: string[]
  matches: Match[]
}

export interface LastSeason {
  position: number
  played: number
  won: number
  drawn: number
  lost: number
  gf: number
  ga: number
}

export interface Team extends TeamSummary {
  country: string
  stadium: string
  manager: string
  lastSeason: LastSeason
  results: Match[]
  fixtures: Match[]
}

export interface TeamsResponse {
  count: number
  leagues: string[]
  teams: Team[]
}

export interface Prediction {
  matchId: string
  probabilities: Record<Result, number>
  pick: Result
  confidence: Confidence
  expectedGoals: { home: number; away: number }
  scoreline: { home: number; away: number }
  edge: number
  headToHead: { played: number; homeWins: number; draws: number; awayWins: number }
  factors: {
    label: string
    detail: string
    impact: Result | "neutral"
    weight: number
  }[]
  rationale: string
  rationaleSource: "model" | "ai" | "template"
  dataset: string
}
