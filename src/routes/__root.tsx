import { createRootRoute, Link, Outlet } from '@tanstack/react-router'

export const Route = createRootRoute({ component: Layout })

const linkClass = 'rounded px-2 py-2 font-semibold underline-offset-4 hover:underline'

function Layout() {
  return (
    <div className="mx-auto flex min-h-dvh max-w-4xl flex-col px-5 pb-16">
      <header className="flex items-center justify-between py-5">
        <Link to="/" className="font-gauge text-2xl font-bold">
          Road to 1000
        </Link>
        <nav className="flex gap-3">
          <Link to="/duel" className={linkClass}>
            Duel
          </Link>
          <Link to="/train" className={linkClass}>
            Train
          </Link>
          <Link to="/player" className={linkClass}>
            Settings
          </Link>
        </nav>
      </header>
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="pt-12 text-bone-dim">
        Unofficial fan project. Not affiliated with Games Workshop. Always check your own rulebook.
      </footer>
    </div>
  )
}
