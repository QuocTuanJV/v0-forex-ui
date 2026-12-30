'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useTheme } from 'next-themes'
import {
  FolderKanban,
  History,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Menu,
  Moon,
  Sun,
  TrendingUp,
  X,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useJournal } from '@/components/journal-provider'
import { Button } from '@/components/ds/button'

const NAV = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/projects', label: 'Projects', icon: FolderKanban },
  { href: '/open-trades', label: 'Open Trades', icon: ListChecks },
  { href: '/trade-history', label: 'Trade History', icon: History },
]

function titleFor(path: string) {
  if (path.startsWith('/trades/')) return 'Trade Detail'
  return NAV.find((n) => path.startsWith(n.href))?.label ?? 'Dashboard'
}

function Brand() {
  return (
    <Link
      href="/dashboard"
      className="flex h-14 shrink-0 items-center gap-2.5 border-b border-border px-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
    >
      <span className="flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
        <TrendingUp className="size-4" aria-hidden />
      </span>
      <span className="truncate text-sm font-semibold">Forex Trading Journal</span>
    </Link>
  )
}

function AccountFooter() {
  const { email } = useJournal()
  const router = useRouter()
  const [signingOut, setSigningOut] = useState(false)

  return (
    <div className="flex flex-col gap-2 border-t border-border p-4">
      <p className="truncate text-xs text-muted-foreground" title={email}>
        {email}
      </p>
      <Button
        variant="outline"
        size="sm"
        loading={signingOut}
        className="w-full justify-start"
        onClick={async () => {
          setSigningOut(true)
          await new Promise((r) => setTimeout(r, 450))
          router.push('/login')
        }}
      >
        {!signingOut && <LogOut />}
        {signingOut ? 'Signing out...' : 'Sign out'}
      </Button>
    </div>
  )
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname()
  const active = pathname.startsWith('/trades/') ? '' : pathname
  return (
    <div className="flex h-full flex-col">
      <Brand />
      <nav aria-label="Main" className="flex flex-1 flex-col gap-1 px-3 py-4">
        {NAV.map(({ href, label, icon: Icon }) => {
          const isActive = active.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              aria-current={isActive ? 'page' : undefined}
              className={cn(
                'flex h-9 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                isActive ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-secondary hover:text-foreground',
              )}
            >
              <Icon className="size-4" aria-hidden />
              {label}
            </Link>
          )
        })}
      </nav>
      <AccountFooter />
    </div>
  )
}

function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme()
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label="Toggle theme"
      onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
    >
      <Sun className="hidden dark:block" />
      <Moon className="dark:hidden" />
    </Button>
  )
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const [drawer, setDrawer] = useState(false)

  useEffect(() => {
    if (!drawer) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setDrawer(false)
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [drawer])

  return (
    <div className="min-h-dvh">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-border bg-card lg:block">
        <SidebarContent />
      </aside>

      {drawer && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
          <button
            type="button"
            aria-label="Dismiss navigation"
            className="absolute inset-0 bg-black/45"
            onClick={() => setDrawer(false)}
          />
          <div className="absolute inset-y-0 left-0 w-72 max-w-[85vw] bg-card shadow-pop">
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Close navigation"
              onClick={() => setDrawer(false)}
              className="absolute right-3 top-3"
            >
              <X />
            </Button>
            <SidebarContent onNavigate={() => setDrawer(false)} />
          </div>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b border-border bg-background/95 px-4 backdrop-blur sm:px-6 lg:px-8">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Open navigation"
            aria-expanded={drawer}
            className="-ml-2 lg:hidden"
            onClick={() => setDrawer(true)}
          >
            <Menu />
          </Button>
          <p className="truncate text-sm font-semibold">{titleFor(pathname)}</p>
          <div className="ml-auto">
            <ThemeToggle />
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  )
}
