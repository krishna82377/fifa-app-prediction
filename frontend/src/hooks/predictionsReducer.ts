import type { Result } from "@/api/types"

export interface SavedPick {
  matchId: string
  pick: Result
  modelPick: Result
  savedAt: string
}

export type PredictionsState = SavedPick[]

export type PredictionsAction =
  | {
      type: "save"
      matchId: string
      pick: Result
      modelPick: Result
      savedAt: string
    }
  | { type: "remove"; matchId: string }
  | { type: "clear" }

export function predictionsReducer(
  state: PredictionsState,
  action: PredictionsAction,
): PredictionsState {
  switch (action.type) {
    case "save":
      return [
        {
          matchId: action.matchId,
          pick: action.pick,
          modelPick: action.modelPick,
          savedAt: action.savedAt,
        },
        ...state.filter((pick) => pick.matchId !== action.matchId),
      ]
    case "remove":
      return state.filter((pick) => pick.matchId !== action.matchId)
    case "clear":
      return []
    default: {
      const exhaustive: never = action
      throw new Error(
        `Unknown prediction action type: ${String(exhaustive)}`,
      )
    }
  }
}
