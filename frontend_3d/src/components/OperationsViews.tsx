import { useState } from 'react'
import { AlertTriangle, BellRing, CalendarCheck2, CheckCheck, Download, Plus, ShieldCheck } from 'lucide-react'
import type { AlertRecord, AttendanceRecord, BusRecord, EmergencyRecord } from '../types/admin'
import { soundFX } from '../lib/sound'

export function EmergenciesView({
  emergencies,
  onResolve,
  onResolveAll,
  onAssignBackup,
}: {
  emergencies: EmergencyRecord[]
  onResolve: (id: string) => Promise<void>
  onResolveAll: () => Promise<void>
  onAssignBackup: (emergId: string, backupBusId: string) => Promise<void>
}) {
  const [tab, setTab] = useState<'active' | 'history'>('active')
  const activeList = emergencies.filter((e) => e.status !== 'resolved' && e.status !== 'rejected')
  const historyList = emergencies.filter((e) => e.status === 'resolved' || e.status === 'rejected')
  const list = tab === 'active' ? activeList : historyList

  return (
    <div className="space-y-5 pb-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
            Emergency Breakdown Control
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Dispatch nearest available backup buses and resolve SOS alerts in real time
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {activeList.length > 0 && (
            <button
              type="button"
              onClick={onResolveAll}
              className="rounded-xl border border-emerald-500/35 bg-emerald-500/15 px-3.5 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25"
            >
              Resolve All ({activeList.length})
            </button>
          )}
          <div className="flex rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-1">
            <button
              type="button"
              onClick={() => setTab('active')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                tab === 'active' ? 'gold-pill-active' : 'text-[var(--text-secondary)]'
              }`}
            >
              Active ({activeList.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('history')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                tab === 'history' ? 'gold-pill-active' : 'text-[var(--text-secondary)]'
              }`}
            >
              History ({historyList.length})
            </button>
          </div>
        </div>
      </div>

      {list.length === 0 ? (
        <div className="glass-panel flex flex-col items-center justify-center rounded-3xl py-16 text-center">
          <ShieldCheck className="h-11 w-11 text-emerald-400/75" />
          <p className="mt-3 font-display text-base font-semibold text-[var(--text-primary)]">
            No {tab === 'active' ? 'active breakdowns' : 'breakdown history'} right now
          </p>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            All fleet buses are operating within normal safety parameters.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {list.map((em) => (
            <div key={em.id} className="glass-panel rounded-3xl p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-red-500/15 text-red-400">
                    <AlertTriangle className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-display text-base font-bold text-[#fbf0d9]">
                      Bus {em.bus_number} — {em.emergency_type || 'Breakdown'}
                    </h3>
                    <p className="text-xs text-[var(--text-secondary)]">
                      Driver: {em.driver_name} · Stop: {em.current_stop || 'Unknown'} · {em.emergency_time}
                    </p>
                  </div>
                </div>
                {em.status !== 'resolved' && (
                  <button
                    type="button"
                    onClick={() => onResolve(em.id)}
                    className="rounded-xl bg-emerald-500/20 px-3.5 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/30"
                  >
                    Mark Resolved
                  </button>
                )}
              </div>

              {em.status !== 'resolved' && em.recommendations && em.recommendations.length > 0 && (
                <div className="mt-4 grid gap-2.5 sm:grid-cols-3">
                  {em.recommendations.map((rec) => (
                    <div
                      key={rec.bus_id}
                      className="flex items-center justify-between rounded-2xl border border-[#e5c287]/25 bg-[#0c1018]/80 px-3.5 py-2.5 text-xs"
                    >
                      <div>
                        <div className="font-semibold text-[#f3d59b]">{rec.bus_number}</div>
                        <div className="text-[11px] text-[var(--text-secondary)]">
                          {rec.distance_km} km · ETA {rec.eta_minutes}m · {rec.available_seats} seats
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onAssignBackup(em.id, rec.bus_id)}
                        className="gold-pill-active rounded-lg px-2.5 py-1 text-[11px] font-bold"
                      >
                        Dispatch
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export function AttendanceView({
  attendance,
  buses,
  dateFilter,
  busFilter,
  onFilterChange,
  onExport,
}: {
  attendance: AttendanceRecord[]
  buses: BusRecord[]
  dateFilter: string
  busFilter: string
  onFilterChange: (date: string, busId: string) => void
  onExport: () => void
}) {
  return (
    <div className="space-y-5 pb-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
            Daily Attendance Logs
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            RFID smart-card boarding &amp; alighting telemetry across KRCE bus routes
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => onFilterChange(e.target.value, busFilter)}
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)]"
          />
          <select
            value={busFilter}
            onChange={(e) => onFilterChange(dateFilter, e.target.value)}
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)]"
          >
            <option value="">All Buses</option>
            {buses.map((b) => (
              <option key={b.id} value={b.id}>
                {b.number}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={onExport}
            className="flex items-center gap-1.5 rounded-xl border border-[#e5c287]/35 bg-[#e5c287]/12 px-3.5 py-2 text-xs font-semibold text-[#f3d59b] hover:bg-[#e5c287]/20"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      <div className="glass-panel overflow-hidden rounded-3xl">
        {attendance.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <CalendarCheck2 className="h-10 w-10 text-[#e5c287]/55" />
            <p className="mt-3 text-sm font-medium text-[var(--text-primary)]">
              No boarding records for this date/bus filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[#0c1018]/75 text-[11px] uppercase tracking-wider text-[#e5c287]">
                  <th className="px-5 py-3.5">Student / Staff</th>
                  <th className="px-5 py-3.5">College ID</th>
                  <th className="px-5 py-3.5">Bus</th>
                  <th className="px-5 py-3.5">Stop</th>
                  <th className="px-5 py-3.5">Tap Time</th>
                  <th className="px-5 py-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {attendance.map((rec, idx) => (
                  <tr key={rec.id || idx} className="hover:bg-[#e5c287]/5">
                    <td className="px-5 py-3.5 font-semibold text-[var(--text-primary)]">
                      {rec.student_name}
                    </td>
                    <td className="px-5 py-3.5 font-mono-tech text-[11px] text-[var(--text-secondary)]">
                      {rec.college_id || rec.user_id}
                    </td>
                    <td className="px-5 py-3.5 text-[#f3d59b]">{rec.bus_number || rec.bus_id}</td>
                    <td className="px-5 py-3.5 text-[var(--text-secondary)]">{rec.stop_name || 'Campus'}</td>
                    <td className="px-5 py-3.5 font-mono-tech text-[11px]">{rec.tap_time}</td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold capitalize ${
                          rec.tap_type === 'boarded'
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : 'bg-sky-500/15 text-sky-300'
                        }`}
                      >
                        {rec.tap_type}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export function AlertsView({
  alerts,
  onOpenSendAlert,
  onResolveAlert,
}: {
  alerts: AlertRecord[]
  onOpenSendAlert: () => void
  onResolveAlert: (id: string) => Promise<void>
}) {
  return (
    <div className="space-y-5 pb-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
            Broadcast Alerts &amp; Notifications
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Dispatch real-time WebSocket advisories and resolve system alerts
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            soundFX.playClick()
            onOpenSendAlert()
          }}
          className="gold-pill-active flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold"
        >
          <Plus className="h-4 w-4" />
          <span>Send Alert</span>
        </button>
      </div>

      <div className="space-y-3">
        {alerts.map((al) => (
          <div
            key={al.id}
            className="glass-panel flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4"
          >
            <div className="flex items-start gap-3">
              <div
                className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                  al.alert_type === 'danger'
                    ? 'bg-red-500/15 text-red-400'
                    : al.alert_type === 'warning'
                      ? 'bg-amber-500/15 text-amber-300'
                      : al.alert_type === 'success'
                        ? 'bg-emerald-500/15 text-emerald-300'
                        : 'bg-[#e5c287]/15 text-[#f3d59b]'
                }`}
              >
                <BellRing className="h-4 w-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="font-display text-sm font-bold text-[var(--text-primary)]">
                    {al.title}
                  </h4>
                  <span className="rounded-full border border-white/10 px-2 py-0.5 text-[10px] text-[var(--text-muted)]">
                    {al.target_bus || al.target_role || 'All'}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{al.message}</p>
                <p className="mt-1 font-mono-tech text-[10px] text-[var(--text-muted)]">{al.sent_at}</p>
              </div>
            </div>

            {al.is_resolved ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-3 py-1 text-[11px] font-semibold text-emerald-300">
                <CheckCheck className="h-3.5 w-3.5" /> Resolved
              </span>
            ) : (
              <button
                type="button"
                onClick={() => onResolveAlert(al.id)}
                className="rounded-xl border border-[#e5c287]/35 bg-[#e5c287]/15 px-3.5 py-1.5 text-xs font-semibold text-[#f3d59b] hover:bg-[#e5c287]/25"
              >
                Mark Resolved
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
