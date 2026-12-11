import { Bell, ChevronDown, LogOut, RefreshCw, Search } from 'lucide-react'
import { useEffect, useRef } from 'react'
import type { AdminSection, AuthSession } from '../types/admin'
import { soundFX } from '../lib/sound'

interface TopBarProps {
  session: AuthSession
  searchQuery: string
  onSearchChange: (q: string) => void
  unreadAlerts: number
  onNavigate: (s: AdminSection) => void
  onRefresh: () => void
  refreshing: boolean
  onLogout: () => void
}

export function TopBar({
  session,
  searchQuery,
  onSearchChange,
  unreadAlerts,
  onNavigate,
  onRefresh,
  refreshing,
  onLogout,
}: TopBarProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        inputRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const initials = (session.name || 'A').charAt(0).toUpperCase()

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/75 px-6 py-3 backdrop-blur-xl">
      {/* Global Command Search */}
      <div className="relative flex w-full max-w-md items-center">
        <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#e5c287]/75" />
        <input
          ref={inputRef}
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search buses, routes, drivers..."
          className="w-full rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] py-2 pl-10 pr-16 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[#e5c287]/55 focus:outline-none"
        />
        <kbd className="pointer-events-none absolute right-3 rounded-md border border-[var(--border-subtle)] bg-[#141925]/70 px-1.5 py-0.5 font-mono-tech text-[10px] text-[var(--text-secondary)]">
          ⌘ K
        </kbd>
      </div>

      {/* Right Status & Profile Controls */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => {
            soundFX.playClick()
            onRefresh()
          }}
          title="Sync Live Data"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] transition hover:border-[#e5c287]/50 hover:text-[#f3d59b]"
        >
          <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin text-[#e5c287]' : ''}`} />
        </button>

        <button
          type="button"
          onClick={() => {
            soundFX.playClick()
            onNavigate('alerts')
          }}
          className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-primary)] transition hover:border-[#e5c287]/50"
        >
          <Bell className="h-4 w-4 text-[#f3d59b]" />
          {unreadAlerts > 0 && (
            <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white shadow-[0_0_8px_rgba(239,68,68,0.8)]">
              {unreadAlerts}
            </span>
          )}
        </button>

        <div className="flex items-center gap-2.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] py-1 pl-1.5 pr-3">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-[#f3d59b] to-[#a87e3c] font-display text-xs font-bold text-[#15110a]">
            {initials}
          </div>
          <div className="hidden text-left sm:block">
            <div className="text-xs font-semibold leading-tight text-[var(--text-primary)]">
              {session.name}
            </div>
            <div className="text-[10px] capitalize text-[var(--text-secondary)]">
              {session.role === 'admin' ? 'Administrator' : session.role}
            </div>
          </div>
          <ChevronDown className="h-3.5 w-3.5 text-[var(--text-muted)]" />
        </div>

        <button
          type="button"
          onClick={() => {
            soundFX.playClick()
            onLogout()
          }}
          title="Sign Out"
          className="flex h-9 items-center gap-1.5 rounded-full border border-red-500/25 bg-red-500/10 px-3 text-xs font-medium text-red-300 transition hover:bg-red-500/20"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span className="hidden md:inline">Logout</span>
        </button>
      </div>
    </header>
  )
}
