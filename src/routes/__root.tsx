import { createRootRoute, Link, Outlet } from '@tanstack/react-router'
import { useTexts } from '@/i18n'

export const Route = createRootRoute({ component: Layout })

const tabs = [
  {
    to: '/',
    name: 'learn',
    icon: 'M4 5h6a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h6z',
  },
  { to: '/practice', name: 'practice', icon: 'M5 5h14v14H5zM9 9h.01M12 12h.01M15 15h.01' },
  { to: '/units', name: 'units', icon: 'M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6z' },
  { to: '/stratagems', name: 'stratagems', icon: 'M13 3 6 13h5l-1 8 8-11h-5z' },
  { to: '/player', name: 'settings', icon: 'M4 8h9M17 8h3M4 16h3M11 16h9M15 6v4M9 14v4' },
] as const

function Layout() {
  const { app } = useTexts()

  return (
    <div className="mx-auto flex min-h-dvh max-w-3xl flex-col px-4 pb-24 sm:pb-10">
      <header className="flex items-center justify-between py-4">
        <Link to="/" className="text-lg font-semibold">
          {app.name}
        </Link>
        {/* One list of links: a bar at the thumb on phones, a line at the top on wider screens. */}
        <nav className="fixed inset-x-0 bottom-0 z-10 grid grid-cols-5 border-t border-line bg-panel pb-[env(safe-area-inset-bottom)] sm:static sm:flex sm:gap-5 sm:border-0 sm:bg-transparent sm:pb-0">
          {tabs.map(({ to, name, icon }) => (
            <Link
              key={to}
              to={to}
              activeOptions={{ exact: to === '/' }}
              className="flex min-h-14 flex-col items-center justify-center text-xs text-soft hover:text-bright data-[status=active]:font-semibold data-[status=active]:text-accent sm:min-h-11 sm:text-base"
            >
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                className="size-6 fill-none stroke-current sm:hidden"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d={icon} />
              </svg>
              {app[name]}
            </Link>
          ))}
        </nav>
      </header>
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="pt-10 text-sm text-soft">{app.disclaimer}</footer>
    </div>
  )
}
