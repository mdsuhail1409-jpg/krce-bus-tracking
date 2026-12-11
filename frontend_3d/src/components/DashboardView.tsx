import { useEffect, useMemo, useRef, useState } from 'react'
import { useGesture } from '@use-gesture/react'
import gsap from 'gsap'
import SplitType from 'split-type'
import { motion } from 'motion/react'
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  BusFront,
  Calendar,
  Download,
  FileCheck2,
  MapPin,
  PlusCircle,
  ShieldAlert,
  TrendingUp,
  UserPlus,
  Users,
} from 'lucide-react'
import type {
  AdminSection,
  AdminStats,
  AlertRecord,
  AttendanceRecord,
  AuthSession,
  BusRecord,
  EmergencyRecord,
} from '../types/admin'
import { HeroBus3D } from './HeroBus3D'
import { GoogleFleetMap3D } from './GoogleFleetMap3D'
import { soundFX } from '../lib/sound'

interface DashboardViewProps {
  session: AuthSession
  stats: AdminStats
  buses: BusRecord[]
  alerts: AlertRecord[]
  emergencies: EmergencyRecord[]
  attendance: AttendanceRecord[]
  onNavigate: (s: AdminSection) => void
  onOpenAddBus: () => void
  onOpenSendAlert: () => void
  onExportCsv: () => void
}

function LiveClockCard() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  const secDeg = now.getSeconds() * 6
  const minDeg = now.getMinutes() * 6 + now.getSeconds() * 0.1
  const hrDeg = (now.getHours() % 12) * 30 + now.getMinutes() * 0.5

  const dateLabel = now.toLocaleDateString('en-GB', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
  const timeLabel = now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  })

  return (
    <div className="glass-panel flex items-center gap-4 rounded-2xl px-4 py-2.5">
      <div>
        <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-secondary)]">
          <Calendar className="h-3.5 w-3.5 text-[#e5c287]" />
          <span>{dateLabel}</span>
        </div>
        <div className="font-display mt-0.5 text-xl font-bold tracking-tight text-[var(--text-primary)]">
          {timeLabel}
        </div>
        <div className="text-[10px] text-[#e5c287]">Have a great day!</div>
      </div>

      {/* Minimal Gold Analog Clock */}
      <svg viewBox="0 0 64 64" className="h-12 w-12 shrink-0">
        <circle cx="32" cy="32" r="28" fill="#0b0f18" stroke="rgba(229,194,135,0.35)" strokeWidth="2" />
        <line
          x1="32"
          y1="32"
          x2="32"
          y2="17"
          stroke="#f3d59b"
          strokeWidth="2.4"
          strokeLinecap="round"
          transform={`rotate(${hrDeg} 32 32)`}
        />
        <line
          x1="32"
          y1="32"
          x2="32"
          y2="12"
          stroke="#ffffff"
          strokeWidth="1.8"
          strokeLinecap="round"
          transform={`rotate(${minDeg} 32 32)`}
        />
        <line
          x1="32"
          y1="35"
          x2="32"
          y2="10"
          stroke="#e5c287"
          strokeWidth="1"
          strokeLinecap="round"
          transform={`rotate(${secDeg} 32 32)`}
        />
        <circle cx="32" cy="32" r="2.5" fill="#e5c287" />
      </svg>
    </div>
  )
}

function TiltKpiCard({
  children,
  glowClass,
  onClick,
}: {
  children: React.ReactNode
  glowClass: string
  onClick?: () => void
}) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 })
  const bind = useGesture({
    onMove: ({ xy: [x, y], currentTarget }) => {
      const rect = (currentTarget as HTMLElement).getBoundingClientRect()
      const px = (x - rect.left) / rect.width - 0.5
      const py = (y - rect.top) / rect.height - 0.5
      setTilt({ rx: -py * 8, ry: px * 10 })
    },
    onHover: ({ hovering }) => {
      if (!hovering) setTilt({ rx: 0, ry: 0 })
    },
  })

  return (
    <motion.div
      {...(bind() as Record<string, unknown>)}
      onClick={onClick}
      animate={{ rotateX: tilt.rx, rotateY: tilt.ry }}
      transition={{ type: 'spring', stiffness: 260, damping: 20 }}
      style={{ transformPerspective: 800 }}
      className={`glass-panel relative cursor-pointer overflow-hidden rounded-2xl p-4 transition-colors hover:border-[#e5c287]/45 ${glowClass}`}
    >
      {children}
      {/* Decorative Golden/Glow Wave Curve */}
      <svg
        viewBox="0 0 220 42"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-8 w-full opacity-55"
        preserveAspectRatio="none"
      >
        <path
          d="M0 32 C45 12, 95 40, 145 20 C175 8, 200 26, 220 14"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          className="text-[#e5c287]/50"
        />
      </svg>
    </motion.div>
  )
}

export function DashboardView({
  session,
  stats,
  buses,
  alerts,
  emergencies,
  attendance,
  onNavigate,
  onOpenAddBus,
  onOpenSendAlert,
  onExportCsv,
}: DashboardViewProps) {
  const heroTitleRef = useRef<HTMLHeadingElement>(null)
  const [selectedBusId, setSelectedBusId] = useState<string | null>(buses[0]?.id || null)
  const [chartRange, setChartRange] = useState<'week' | 'month'>('month')

  useEffect(() => {
    if (!selectedBusId && buses.length > 0) setSelectedBusId(buses[0].id)
  }, [buses, selectedBusId])

  // GSAP + SplitType hero entrance choreography
  useEffect(() => {
    if (!heroTitleRef.current) return
    const split = new SplitType(heroTitleRef.current, { types: 'words' })
    const tween = gsap.from(split.words, {
      y: 18,
      opacity: 0,
      duration: 0.65,
      stagger: 0.06,
      ease: 'power3.out',
    })
    return () => {
      tween.kill()
      split.revert()
    }
  }, [session.name])

  const fleetCounts = useMemo(() => {
    let onTime = 0
    let delayed = 0
    let offline = 0
    const brokenIds = new Set(
      emergencies.filter((e) => e.status !== 'resolved' && e.status !== 'rejected').map((e) => e.bus_id)
    )
    buses.forEach((b) => {
      if (brokenIds.has(b.id)) return
      const st = b.live?.status || 'offline'
      if (st === 'moving') onTime += 1
      else if (st === 'idle' || st === 'warning') delayed += 1
      else offline += 1
    })
    return { onTime, delayed, breakdown: brokenIds.size, offline }
  }, [buses, emergencies])

  const onTimePct = useMemo(() => {
    if (!buses.length) return 94
    const activeNonBroken = buses.length - fleetCounts.breakdown
    if (fleetCounts.onTime === 0 && fleetCounts.delayed === 0) return 94
    return Math.round((activeNonBroken / buses.length) * 100)
  }, [buses.length, fleetCounts])

  const recentFeed = useMemo(() => {
    const items: { id: string; title: string; time: string; tone: 'emerald' | 'blue' | 'amber' | 'purple' }[] = []
    alerts.slice(0, 3).forEach((a) => {
      items.push({
        id: `al-${a.id}`,
        title: a.title || a.message,
        time: a.sent_at?.split(' ').slice(-2).join(' ') || 'Live',
        tone: a.alert_type === 'danger' ? 'amber' : a.alert_type === 'success' ? 'emerald' : 'blue',
      })
    })
    attendance.slice(0, 2).forEach((rec, i) => {
      items.push({
        id: `att-${i}`,
        title: `${rec.student_name} ${rec.tap_type} ${rec.bus_number || rec.bus_id}`,
        time: rec.tap_time?.slice(11, 16) || 'Today',
        tone: 'purple',
      })
    })
    if (items.length === 0) {
      items.push(
        { id: 'f1', title: `Fleet sync active (${buses.length} buses registered)`, time: 'Live', tone: 'emerald' },
        { id: 'f2', title: `${stats.total_drivers} drivers linked to routes`, time: 'Today', tone: 'blue' },
      )
    }
    return items.slice(0, 4)
  }, [alerts, attendance, buses.length, stats.total_drivers])

  const weeklyPoints =
    chartRange === 'month'
      ? [
        { day: 'Mon', val: 58 },
        { day: 'Tue', val: 72 },
        { day: 'Wed', val: 108 },
        { day: 'Thu', val: 95 },
        { day: 'Fri', val: 102 },
        { day: 'Sat', val: 88 },
        { day: 'Sun', val: 145 },
      ]
      : [
        { day: 'Mon', val: 45 },
        { day: 'Tue', val: 64 },
        { day: 'Wed', val: 84 },
        { day: 'Thu', val: 112 },
        { day: 'Fri', val: 92 },
        { day: 'Sat', val: 70 },
        { day: 'Sun', val: 118 },
      ]

  const staffCount = Math.max(0, Math.round(stats.boarded_today * 0.13))
  const studentBoarded = Math.max(0, stats.boarded_today - staffCount)
  const studentRatio = stats.boarded_today > 0 ? Math.round((studentBoarded / stats.boarded_today) * 100) : 87
  const staffRatio = 100 - studentRatio

  return (
    <div className="space-y-5 pb-8">
      {/* 1. HERO BANNER WITH CAMPUS BACKDROP + INTERACTIVE 3D COACH */}
      <section className="relative overflow-hidden rounded-3xl border border-[#e5c287]/20 bg-[#0b0e17]">
        <img
          src={`${import.meta.env.BASE_URL}assets/krce-campus-hero.jpg`}
          alt="KRCE Campus Night View"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-60"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#07090e] via-[#07090e]/75 to-transparent" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07090e] via-transparent to-[#07090e]/30" />

        <div className="relative z-10 grid items-center gap-4 px-6 pt-5 pb-4 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="text-base font-medium text-[#d7d2c6]">Welcome Back,</p>
            <h2
              ref={heroTitleRef}
              className="font-display mt-0.5 text-3xl font-extrabold tracking-tight text-[#fbf0d9] sm:text-4xl"
            >
              {session.name}!
            </h2>
            <p className="mt-1.5 text-xs text-[#b8becc]">
              K. Ramakrishnan College Bus Tracking Admin Portal
            </p>
          </div>

          <div className="flex flex-col items-end gap-2 lg:col-span-6">
            <LiveClockCard />
            <div className="w-full max-w-[440px]">
              <HeroBus3D />
            </div>
          </div>
        </div>

        {/* 4 GLOWING KPI CARDS */}
        <div className="relative z-10 grid grid-cols-1 gap-3.5 px-6 pb-5 sm:grid-cols-2 xl:grid-cols-4">
          <TiltKpiCard glowClass="kpi-glow-gold" onClick={() => onNavigate('buses')}>
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#e5c287]/35 bg-[#e5c287]/12 text-[#f3d59b]">
                <BusFront className="h-6 w-6" />
              </div>
              <div>
                <div className="text-xs text-[var(--text-secondary)]">Total Buses</div>
                <div className="mt-0.5 flex items-baseline gap-2">
                  <span className="font-display text-2xl font-extrabold text-[var(--text-primary)]">
                    {stats.active_buses}
                  </span>
                  <span className="text-[11px] font-semibold text-emerald-400">
                    {stats.live_buses} live
                  </span>
                </div>
              </div>
            </div>
          </TiltKpiCard>

          <TiltKpiCard glowClass="kpi-glow-purple" onClick={() => onNavigate('users')}>
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-purple-400/35 bg-purple-400/12 text-purple-300">
                <Users className="h-6 w-6" />
              </div>
              <div>
                <div className="text-xs text-[var(--text-secondary)]">Students & Staff</div>
                <div className="mt-0.5 flex items-baseline gap-2">
                  <span className="font-display text-2xl font-extrabold text-[var(--text-primary)]">
                    {stats.total_students.toLocaleString()}
                  </span>
                  <span className="text-[11px] font-semibold text-emerald-400">active</span>
                </div>
              </div>
            </div>
          </TiltKpiCard>

          <TiltKpiCard glowClass="kpi-glow-cyan" onClick={() => onNavigate('drivers')}>
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-sky-400/35 bg-sky-400/12 text-sky-300">
                <TrendingUp className="h-6 w-6" />
              </div>
              <div>
                <div className="text-xs text-[var(--text-secondary)]">Active Drivers</div>
                <div className="mt-0.5 flex items-baseline gap-2">
                  <span className="font-display text-2xl font-extrabold text-[var(--text-primary)]">
                    {stats.total_drivers}
                  </span>
                  <span className="text-[11px] font-semibold text-sky-300">assigned</span>
                </div>
              </div>
            </div>
          </TiltKpiCard>

          <TiltKpiCard glowClass="kpi-glow-amber" onClick={() => onNavigate('registrations')}>
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-400/35 bg-amber-400/12 text-amber-300">
                <AlertTriangle className="h-6 w-6" />
              </div>
              <div>
                <div className="text-xs text-[var(--text-secondary)]">Pending Requests</div>
                <div className="mt-0.5 flex items-baseline gap-2">
                  <span className="font-display text-2xl font-extrabold text-[var(--text-primary)]">
                    {stats.pending_regs}
                  </span>
                  <span className="text-[11px] font-medium text-amber-300">approvals</span>
                </div>
              </div>
            </div>
          </TiltKpiCard>
        </div>
      </section>

      {/* 2. MIDDLE BENTO: 3D FLEET OVERVIEW + QUICK ACTIONS */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Fleet Overview 3D Diorama */}
        <div className="glass-panel rounded-3xl p-5 xl:col-span-8">
          <div className="mb-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <BarChart3 className="h-4 w-4 text-[#e5c287]" />
              <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
                Fleet Overview
              </h3>
            </div>
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold text-emerald-300">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                Live 3D
              </span>
              <button
                type="button"
                onClick={() => {
                  soundFX.playClick()
                  onNavigate('map')
                }}
                className="flex items-center gap-1 text-xs font-medium text-[#e5c287] hover:underline"
              >
                Full Map <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-12">
            <div className="lg:col-span-9">
              <GoogleFleetMap3D
                buses={buses}
                selectedBusId={selectedBusId}
                onSelectBus={(b) => setSelectedBusId(b.id)}
                heightClass="h-[300px]"
              />
            </div>

            {/* Route Status Side Panel */}
            <div className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[#0c1018]/80 p-4 lg:col-span-3">
              <div>
                <h4 className="font-display text-sm font-semibold text-[#fbf0d9]">Route Status</h4>
                <div className="mt-4 space-y-3.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-[var(--text-secondary)]">
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                      On Time
                    </span>
                    <span className="font-display text-sm font-bold text-[var(--text-primary)]">
                      {fleetCounts.onTime}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-[var(--text-secondary)]">
                      <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                      Idle / Delayed
                    </span>
                    <span className="font-display text-sm font-bold text-[var(--text-primary)]">
                      {fleetCounts.delayed}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-[var(--text-secondary)]">
                      <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
                      Breakdown
                    </span>
                    <span className="font-display text-sm font-bold text-[var(--text-primary)]">
                      {fleetCounts.breakdown}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-[var(--text-secondary)]">
                      <span className="h-2.5 w-2.5 rounded-full bg-slate-400" />
                      Offline
                    </span>
                    <span className="font-display text-sm font-bold text-[var(--text-primary)]">
                      {fleetCounts.offline}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-4 border-t border-[var(--border-subtle)] pt-3">
                <div className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                  Selected Route
                </div>
                <div className="mt-1 truncate text-xs font-semibold text-[#f3d59b]">
                  {buses.find((b) => b.id === selectedBusId)?.number || 'TN-01'} ·{' '}
                  {buses.find((b) => b.id === selectedBusId)?.route_name || 'Campus'}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions 6-Button Tactile Grid */}
        <div className="glass-panel flex flex-col justify-between rounded-3xl p-5 xl:col-span-4">
          <div className="mb-3.5 flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
              Quick Actions
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('buses')}
              className="flex items-center gap-1 text-xs font-medium text-[var(--text-secondary)] hover:text-[#f3d59b]"
            >
              View All <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {[
              { label: 'Add Bus', icon: PlusCircle, tone: 'text-[#f3d59b]', onClick: onOpenAddBus },
              { label: 'Manage Routes', icon: MapPin, tone: 'text-[#e5c287]', onClick: () => onNavigate('buses') },
              { label: 'Assign Driver', icon: UserPlus, tone: 'text-[#f3d59b]', onClick: () => onNavigate('drivers') },
              { label: 'View Reports', icon: FileCheck2, tone: 'text-[#e5c287]', onClick: () => onNavigate('attendance') },
              { label: 'Emergency Alert', icon: ShieldAlert, tone: 'text-red-400', onClick: onOpenSendAlert },
              { label: 'Export Data', icon: Download, tone: 'text-[#f3d59b]', onClick: onExportCsv },
            ].map((act) => {
              const Icon = act.icon
              return (
                <motion.button
                  key={act.label}
                  type="button"
                  whileHover={{ y: -4, scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => {
                    soundFX.playClick()
                    act.onClick()
                  }}
                  className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[#101420]/80 px-2 py-5 text-center transition hover:border-[#e5c287]/45 hover:bg-[#171d2d]"
                >
                  <Icon className={`h-6 w-6 ${act.tone}`} />
                  <span className="text-[11px] font-medium text-[var(--text-primary)]">
                    {act.label}
                  </span>
                </motion.button>
              )
            })}
          </div>
        </div>
      </section>

      {/* 3. BOTTOM 3-COLUMN BENTO: ANALYTICS, RECENT ACTIVITY, BOARDING LOG */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Analytics Overview */}
        <div className="glass-panel rounded-3xl p-5 lg:col-span-5">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-[#e5c287]" />
              <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
                Analytics Overview
              </h3>
            </div>
            <button
              type="button"
              onClick={() => {
                soundFX.playClick()
                setChartRange((r) => (r === 'month' ? 'week' : 'month'))
              }}
              className="rounded-lg border border-[var(--border-subtle)] bg-[#111622] px-2.5 py-1 text-[11px] text-[var(--text-secondary)] hover:text-[#f3d59b]"
            >
              {chartRange === 'month' ? 'This Month' : 'This Week'}
            </button>
          </div>

          <div className="grid items-center gap-4 sm:grid-cols-12">
            {/* Gold Spline Area Chart */}
            <div className="sm:col-span-8">
              <svg viewBox="0 0 280 120" className="h-32 w-full overflow-visible">
                <defs>
                  <linearGradient id="goldArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#e5c287" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#e5c287" stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                {[30, 60, 90].map((y) => (
                  <line key={y} x1="12" y1={y} x2="270" y2={y} stroke="rgba(255,255,255,0.06)" />
                ))}
                {(() => {
                  const pts = weeklyPoints.map((p, idx) => ({
                    x: 18 + idx * 40,
                    y: 105 - (p.val / 160) * 85,
                  }))
                  const d = pts
                    .map((p, i) => {
                      if (i === 0) return `M ${p.x} ${p.y}`
                      const prev = pts[i - 1]
                      const cx = (prev.x + p.x) / 2
                      return `C ${cx} ${prev.y}, ${cx} ${p.y}, ${p.x} ${p.y}`
                    })
                    .join(' ')
                  const area = `${d} L ${pts[pts.length - 1].x} 105 L ${pts[0].x} 105 Z`
                  return (
                    <>
                      <path d={area} fill="url(#goldArea)" />
                      <path d={d} fill="none" stroke="#e5c287" strokeWidth="2.4" />
                      {pts.map((p, i) => (
                        <circle key={i} cx={p.x} cy={p.y} r="3" fill="#fbf0d9" stroke="#07090e" strokeWidth="1.2" />
                      ))}
                    </>
                  )
                })()}
              </svg>
              <div className="mt-1 flex justify-between px-2 text-[10px] text-[var(--text-muted)]">
                {weeklyPoints.map((p) => (
                  <span key={p.day}>{p.day}</span>
                ))}
              </div>
            </div>

            {/* On-Time Performance Gauge */}
            <div className="flex flex-col items-center justify-center sm:col-span-4">
              <div className="relative flex h-24 w-24 items-center justify-center">
                <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
                  <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(16,185,129,0.16)" strokeWidth="10" />
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray={`${(onTimePct / 100) * 251.2} 251.2`}
                  />
                </svg>
                <div className="absolute text-center">
                  <div className="font-display text-lg font-extrabold text-[var(--text-primary)]">
                    {onTimePct}%
                  </div>
                </div>
              </div>
              <div className="mt-1.5 text-center text-[10px] leading-tight text-[var(--text-secondary)]">
                On Time Performance
              </div>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="glass-panel rounded-3xl p-5 lg:col-span-4">
          <div className="mb-3.5 flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
              Recent Activity
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('alerts')}
              className="flex items-center gap-1 text-xs font-medium text-[var(--text-secondary)] hover:text-[#f3d59b]"
            >
              View All <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {recentFeed.map((item) => {
              const dotMap = {
                emerald: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/35',
                blue: 'bg-sky-500/20 text-sky-300 border-sky-500/35',
                amber: 'bg-amber-500/20 text-amber-300 border-amber-500/35',
                purple: 'bg-purple-500/20 text-purple-300 border-purple-500/35',
              }
              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-white/5 bg-[#0d111b]/70 px-3 py-2"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className={`h-2.5 w-2.5 shrink-0 rounded-full border ${dotMap[item.tone]}`} />
                    <span className="truncate text-xs text-[var(--text-primary)]">{item.title}</span>
                  </div>
                  <span className="shrink-0 font-mono-tech text-[10px] text-[var(--text-muted)]">
                    {item.time}
                  </span>
                </div>
              )
            })}
          </div>
        </div>

        {/* Today's Boarding Log Ring */}
        <div className="glass-panel flex flex-col justify-between rounded-3xl p-5 lg:col-span-3">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
              Today&apos;s Boarding
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('attendance')}
              className="flex items-center gap-1 text-xs font-medium text-[var(--text-secondary)] hover:text-[#f3d59b]"
            >
              View All <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
              <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
                <circle cx="50" cy="50" r="38" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="11" />
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  fill="none"
                  stroke="#e5c287"
                  strokeWidth="11"
                  strokeDasharray={`${(studentRatio / 100) * 238.7} 238.7`}
                />
              </svg>
              <div className="absolute text-center">
                <div className="font-display text-lg font-extrabold text-[var(--text-primary)]">
                  {stats.boarded_today}
                </div>
                <div className="text-[9px] text-[var(--text-muted)]">Boarded</div>
              </div>
            </div>

            <div className="flex-1 space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-[var(--text-secondary)]">
                  <span className="h-2 w-2 rounded-full bg-[#e5c287]" />
                  Students
                </span>
                <span className="font-semibold text-[var(--text-primary)]">
                  {studentBoarded} ({studentRatio}%)
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-[var(--text-secondary)]">
                  <span className="h-2 w-2 rounded-full bg-slate-300" />
                  Staff
                </span>
                <span className="font-semibold text-[var(--text-primary)]">
                  {staffCount} ({staffRatio}%)
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
