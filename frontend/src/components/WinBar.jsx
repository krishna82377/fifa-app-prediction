const OUTCOME_COLORS = {
  home: "bg-sky-500",
  draw: "bg-amber-500",
  away: "bg-emerald-500",
}

function WinBar({ probabilities }) {
  const segments = [
    { label: "Home", value: probabilities.home ?? 0, className: OUTCOME_COLORS.home },
    { label: "Draw", value: probabilities.draw ?? 0, className: OUTCOME_COLORS.draw },
    { label: "Away", value: probabilities.away ?? 0, className: OUTCOME_COLORS.away },
  ]

  const total = segments.reduce((sum, segment) => sum + segment.value, 0)

  const segmentsPct = segments.map((segment) => ({
    ...segment,
    pct: total > 0 ? (segment.value / total) * 100 : 0,
  }))

  return (
    <div className="flex flex-col gap-2">
      <div className="flex h-3 w-full overflow-hidden rounded-full bg-muted">
        {segmentsPct.map((segment) => (
          <div
            key={segment.label}
            className={segment.className}
            style={{ width: `${segment.pct}%` }}
          />
        ))}
      </div>
      <div className="flex flex-wrap justify-between gap-2 text-xs text-muted-foreground">
        {segmentsPct.map((segment) => (
          <span key={segment.label} className="flex items-center gap-1.5">
            <span className={`size-2 rounded-full ${segment.className}`} />
            {segment.label} {segment.pct.toFixed(0)}%
          </span>
        ))}
      </div>
    </div>
  )
}

export default WinBar
