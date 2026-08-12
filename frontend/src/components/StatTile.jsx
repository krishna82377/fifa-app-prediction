import { Card, CardContent } from "@/components/ui/card"

function StatTile({ label, value, sub }) {
  return (
    <Card className="gap-1 py-4">
      <CardContent className="flex flex-col items-center gap-1 px-4 text-center">
        <span className="text-xs text-muted-foreground">{label}</span>
        <span className="text-2xl font-bold">{value}</span>
        {sub ? <span className="text-xs text-muted-foreground">{sub}</span> : null}
      </CardContent>
    </Card>
  )
}

export default StatTile
