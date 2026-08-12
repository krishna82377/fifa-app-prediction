export function settle(saved, match) {
  if (match.status !== "finished" || match.result == null) {
    return { status: "pending", modelHit: null }
  }
  return {
    status: saved.pick === match.result ? "hit" : "miss",
    modelHit: saved.modelPick === match.result,
  }
}

export function summarise(predictions, matchesById) {
  const settledMatches = predictions
    .map((saved) => ({ saved, match: matchesById[saved.matchId] }))
    .filter((entry) => entry.match)
    .map((entry) => ({
      ...entry,
      outcome: settle(entry.saved, entry.match),
    }))
    .filter((entry) => entry.outcome.status !== "pending")

  const hits = settledMatches.filter((entry) => entry.outcome.status === "hit")
  const modelHits = settledMatches.filter((entry) => entry.outcome.modelHit)

  const total = settledMatches.length
  return {
    total: predictions.length,
    settled: total,
    pending: predictions.length - total,
    hits: hits.length,
    misses: total - hits.length,
    modelHits: modelHits.length,
    modelMisses: total - modelHits.length,
    accuracy: total > 0 ? hits.length / total : 0,
    modelAccuracy: total > 0 ? modelHits.length / total : 0,
  }
}
