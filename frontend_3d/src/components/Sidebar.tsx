import {
  AlertTriangle,
  Bell,
  BusFront,
  CalendarCheck2,
  ChevronRight,
  KeyRound,
  LayoutDashboard,
  Map as MapIcon,
  Moon,
  Sun,
  UserCheck,
  UserPlus,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react'
import type { AdminSection } from '../types/admin'
import { KrceCrestLogo } from './KrceCrestLogo'
import { soundFX } from '../lib/sound'

interface SidebarProps {
  active: AdminSection
  onSelect: (section: AdminSection) => void
  isLight: boolean
  onToggleTheme: () => void
  muted: boolean
  onToggleMute: () => void
  badges: {
    registrations: number
    passwords: number
    emergencies: number
    alerts: number
  }
}

export function Sidebar({
  active,
  onSelect,
  isLight,
  onToggleTheme,
  muted,
  onToggleMute,
  badges,
}: SidebarProps) {
  const navItems: { id: AdminSection; label: string; icon: typeof LayoutDashboard; badge?: number; badgeTone?: 'red' | 'gold' }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'map', label: 'Live Fleet Map', icon: MapIcon },
    { id: 'buses', label: 'Buses & Routes', icon: BusFront },
    { id: 'drivers', label: 'Drivers', icon: UserCheck },
    { id: 'users', label: 'Students & Staff', icon: Users },
    { id: 'registrations', label: 'Registrations', icon: UserPlus, badge: badges.registrations, badgeTone: 'gold' },
    { id: 'passwords', label: 'Password Resets', icon: KeyRound, badge: badges.passwords, badgeTone: 'gold' },
    { id: 'emergencies', label: 'Breakdowns', icon: AlertTriangle, badge: badges.emergencies, badgeTone: 'red' },
    { id: 'attendance', label: 'Attendance', icon: CalendarCheck2 },
    { id: 'alerts', label: 'Alerts', icon: Bell, badge: badges.alerts, badgeTone: 'gold' },
  ]

  return (
    <aside className="fixed inset-y-0 left-0 z-30 flex w-[238px] flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-sidebar)] backdrop-blur-2xl">
      {/* Brand Crest */}
      <div className="flex flex-col items-center px-4 pt-4 pb-3 text-center">
        <KrceCrestLogo className="h-11 w-11 drop-shadow-[0_0_12px_rgba(229,194,135,0.45)]" />
        <h1 className="font-display mt-1 text-lg font-extrabold tracking-[0.16em] text-[#f3d59b]">
          KRCE
        </h1>
        <p className="text-[10px] leading-tight text-[var(--text-secondary)]">
          K. Ramakrishnan
          <br />
          College of Engineering
        </p>
      </div>

      {/* Navigation Links */}
      <nav data-lenis-prevent className="min-h-0 flex-1 space-y-1 overflow-y-auto overscroll-contain px-3 py-1">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = active === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                soundFX.playClick()
                onSelect(item.id)
              }}
              className={`group flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-[13px] font-medium transition-all duration-200 ${
                isActive
                  ? 'gold-pill-active font-semibold'
                  : 'text-[var(--text-secondary)] hover:bg-[#e5c287]/10 hover:text-[var(--text-primary)]'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Icon
                  className={`h-4 w-4 transition-transform duration-200 group-hover:scale-110 ${
                    isActive ? 'text-[#16120b]' : 'text-[#e5c287]/80'
                  }`}
                />
                <span>{item.label}</span>
              </span>
              <span className="flex items-center gap-1.5">
                {!!item.badge && item.badge > 0 && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none ${
                      item.badgeTone === 'red'
                        ? 'bg-red-500 text-white shadow-[0_0_10px_rgba(239,68,68,0.65)]'
                        : isActive
                          ? 'bg-[#16120b]/20 text-[#16120b]'
                          : 'bg-[#e5c287]/20 text-[#f3d59b]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
                {isActive && <ChevronRight className="h-3.5 w-3.5 text-[#16120b]/80" />}
              </span>
            </button>
          )
        })}
      </nav>

      {/* Bottom Showcase Card */}
      <div className="px-3 pb-2 pt-1">
        <div className="relative overflow-hidden rounded-2xl border border-[#e5c287]/25 bg-gradient-to-b from-[#171a24] to-[#0a0c12] p-3">
          <p className="relative z-10 text-[11px] font-medium italic leading-snug text-[#f6f3eb]">
            Safe Journey.
            <br />
            <span className="text-[#e5c287]">Stronger Campus.</span>
          </p>
          <div className="mt-2 overflow-hidden rounded-xl border border-[#e5c287]/20">
            <img
              src={`${import.meta.env.BASE_URL}assets/krce-bus-promo.jpg`}
              alt="KRCE Coach"
              className="h-16 w-full object-cover object-center transition-transform duration-500 hover:scale-105"
            />
          </div>
        </div>
      </div>

      {/* Bottom Theme & Audio Controls */}
      <div className="flex items-center justify-between border-t border-[var(--border-subtle)] px-4 py-2.5">
        <button
          type="button"
          onClick={() => {
            soundFX.playClick()
            onToggleTheme()
          }}
          aria-label="Toggle Light/Dark Theme"
          className="flex items-center gap-2 rounded-full border border-[#e5c287]/25 bg-[#121622]/75 px-2.5 py-1 text-[11px] text-[#f3d59b] transition hover:border-[#e5c287]/50"
        >
          <Sun className={`h-3.5 w-3.5 ${isLight ? 'text-[#f3d59b]' : 'opacity-45'}`} />
          <div className="relative h-4 w-7 rounded-full bg-[#242a3a]">
            <div
              className={`absolute top-0.5 h-3 w-3 rounded-full bg-[#e5c287] transition-all ${
                isLight ? 'left-0.5' : 'left-3.5'
              }`}
            />
          </div>
          <Moon className={`h-3.5 w-3.5 ${!isLight ? 'text-[#f3d59b]' : 'opacity-45'}`} />
        </button>

        <button
          type="button"
          onClick={onToggleMute}
          title={muted ? 'Unmute UI Sounds' : 'Mute UI Sounds'}
          className="flex h-7 w-7 items-center justify-center rounded-full border border-[#e5c287]/20 text-[var(--text-secondary)] transition hover:border-[#e5c287]/50 hover:text-[#f3d59b]"
        >
          {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
        </button>
      </div>
    </aside>
  )
}
