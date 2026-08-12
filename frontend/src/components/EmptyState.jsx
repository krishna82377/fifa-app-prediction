import { SearchX } from "lucide-react"

function EmptyState({ title, description }) {
  return (
    <div className="flex flex-col items-center gap-2 py-16 text-center">
      <SearchX className="size-8 text-muted-foreground" />
      <p className="text-sm font-medium">{title}</p>
      {description ? (
        <p className="text-sm text-muted-foreground">{description}</p>
      ) : null}
    </div>
  )
}

export default EmptyState
