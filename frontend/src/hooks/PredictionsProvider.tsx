import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
} from "react"
import type { ReactNode } from "react"

import {
  predictionsReducer,
  type PredictionsState,
  type SavedPick,
} from "@/hooks/predictionsReducer"

const STORAGE_KEY = "predictions"

function isResult(value: unknown): value is SavedPick["pick"] {
  return value === "home" || value === "draw" || value === "away"
}

function isSavedPick(value: unknown): value is SavedPick {
  if (typeof value !== "object" || value === null) return false
  const pick = value as Record<string, unknown>
  return (
    typeof pick.matchId === "string" &&
    isResult(pick.pick) &&
    isResult(pick.modelPick) &&
    typeof pick.savedAt === "string"
  )
}

function initPredictions(): PredictionsState {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (stored) {
      const parsed: unknown = JSON.parse(stored)
      if (Array.isArray(parsed)) {
        return parsed.filter(isSavedPick)
      }
    }
  } catch {
    /* ignore malformed storage */
  }
  return []
}

interface PredictionsContextValue {
  predictions: PredictionsState
  save: (pick: SavedPick) => void
  remove: (matchId: string) => void
  clear: () => void
  pickFor: (matchId: string) => SavedPick | undefined
}

const PredictionsContext = createContext<PredictionsContextValue | null>(null)

export function PredictionsProvider({ children }: { children: ReactNode }) {
  const [predictions, dispatch] = useReducer(
    predictionsReducer,
    [],
    initPredictions,
  )

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(predictions))
    } catch {
      /* ignore write failures */
    }
  }, [predictions])

  const value = useMemo<PredictionsContextValue>(
    () => ({
      predictions,
      save: (pick: SavedPick) => dispatch({ type: "save", ...pick }),
      remove: (matchId: string) => dispatch({ type: "remove", matchId }),
      clear: () => dispatch({ type: "clear" }),
      pickFor: (matchId: string) =>
        predictions.find((pick) => pick.matchId === matchId),
    }),
    [predictions],
  )

  return (
    <PredictionsContext.Provider value={value}>
      {children}
    </PredictionsContext.Provider>
  )
}

export function usePredictions(): PredictionsContextValue {
  const context = useContext(PredictionsContext)
  if (!context) {
    throw new Error("usePredictions must be used within a PredictionsProvider")
  }
  return context
}
