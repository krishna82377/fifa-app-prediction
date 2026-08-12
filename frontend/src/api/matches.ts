import { cached } from "./cache"
import { request } from "./client"
import type {
  Match,
  MatchesResponse,
  Prediction,
  Team,
  TeamsResponse,
} from "./types"

export function getMatches(params?: URLSearchParams | string) {
  const query = params instanceof URLSearchParams ? params.toString() : (params ?? "")
  return request<MatchesResponse>(`/api/matches${query ? `?${query}` : ""}`)
}

export function getMatch(id: string) {
  return cached(`match:${id}`, () =>
    request<Match>(`/api/matches/${id}`),
  )
}

export function getTeams() {
  return request<TeamsResponse>("/api/teams")
}

export function getTeam(id: string) {
  return cached(`team:${id}`, () => request<Team>(`/api/teams/${id}`))
}

export function getPrediction(id: string) {
  return cached(`prediction:${id}`, () =>
    request<Prediction>(`/api/predict/${id}`),
  )
}
