import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { usePredictions } from '@/hooks/PredictionsProvider'
import { cn } from '@/lib/utils'

const navItems = [
  { to: '/', label: 'Matches', end: true },
  { to: '/teams', label: 'Teams' },
  { to: '/my-predictions', label: 'My Predictions' },
]

type NavItem = { to: string; label: string; end?: boolean }

function isItemActive(item: NavItem, pathname: string) {
  return item.end
    ? pathname === item.to
    : pathname === item.to || pathname.startsWith(`${item.to}/`)
}

function Layout() {
  const { predictions } = usePredictions()
  const { pathname } = useLocation()

  return (
    <div className="flex min-h-svh flex-col">
      <header className="sticky top-0 z-10 border-b bg-card/95 backdrop-blur">
        <nav className="flex items-center px-4 py-3">
          <div className="flex w-fit max-w-full flex-wrap items-center gap-1.5 rounded-full border bg-card p-1.5 shadow-sm">
            {navItems.map((item) => {
              const active = isItemActive(item, pathname)

              return (
                <Button
                  key={item.to}
                  asChild
                  variant={active ? 'default' : 'ghost'}
                  className={cn(
                    'h-10 cursor-pointer rounded-full px-5 sm:px-6',
                    !active && 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  <NavLink to={item.to} end={item.end}>
                    {item.label}
                    {item.to === '/my-predictions' && (
                      <Badge variant={active ? 'secondary' : 'default'}>
                        {predictions.length}
                      </Badge>
                    )}
                  </NavLink>
                </Button>
              )
            })}
          </div>
        </nav>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        <Outlet />
      </main>
    </div>
  )
}

export default Layout
