import { Progress } from "@/components/ui/progress"

const IMPACT_CLASSES = {
  home: "[&_[data-slot=progress-indicator]]:bg-sky-500",
  draw: "[&_[data-slot=progress-indicator]]:bg-amber-500",
  away: "[&_[data-slot=progress-indicator]]:bg-emerald-500",
  neutral: "[&_[data-slot=progress-indicator]]:bg-slate-400",
}

function FactorList({ factors }) {
  return (
    <div className="flex flex-col gap-3">
      {factors.map((factor, i) => (
        <div key={i} className="flex flex-col gap-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-medium">{factor.label}</span>
            <span className="text-xs text-muted-foreground">{factor.weight}%</span>
          </div>
          <Progress
            value={factor.weight}
            className={IMPACT_CLASSES[factor.impact] ?? IMPACT_CLASSES.neutral}
          />
          {factor.detail ? (
            <p className="text-xs text-muted-foreground">{factor.detail}</p>
          ) : null}
        </div>
      ))}
    </div>
  )
}

export default FactorList
