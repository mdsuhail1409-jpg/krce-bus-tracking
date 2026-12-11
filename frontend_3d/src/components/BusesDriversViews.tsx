import { BusFront, Edit3, MapPin, Phone, Plus, Trash2, UserCheck } from 'lucide-react'
import type { BusRecord, DriverRecord } from '../types/admin'
import { soundFX } from '../lib/sound'

export function BusesView({
  buses,
  searchQuery,
  onAddBus,
  onEditBus,
  onDeleteBus,
  onLocateBus,
}: {
  buses: BusRecord[]
  searchQuery: string
  onAddBus: () => void
  onEditBus: (bus: BusRecord) => void
  onDeleteBus: (bus: BusRecord) => void
  onLocateBus: () => void
}) {
  const q = searchQuery.trim().toLowerCase()
  const filtered = buses.filter(
    (b) =>
      !q ||
      b.number.toLowerCase().includes(q) ||
      b.route_name.toLowerCase().includes(q) ||
      (b.driver_name || '').toLowerCase().includes(q)
  )

  return (
    <div className="space-y-5 pb-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
            Buses &amp; Routes Register
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Manage active college buses, route stop sequences, seating capacities, and driver assignments
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            soundFX.playClick()
            onAddBus()
          }}
          className="gold-pill-active flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition hover:brightness-105"
        >
          <Plus className="h-4 w-4" />
          <span>Add Bus</span>
        </button>
      </div>

      <div className="glass-panel overflow-hidden rounded-3xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[#0c1018]/75 text-[11px] uppercase tracking-wider text-[#e5c287]">
                <th className="px-5 py-3.5">Bus No.</th>
                <th className="px-5 py-3.5">Route &amp; Stops</th>
                <th className="px-5 py-3.5">Assigned Driver</th>
                <th className="px-5 py-3.5">Capacity / Boarded</th>
                <th className="px-5 py-3.5">GPS Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {filtered.map((bus) => {
                const st = bus.live?.status || 'offline'
                const pct = Math.min(100, Math.round((bus.boarded_today / Math.max(bus.capacity, 1)) * 100))
                return (
                  <tr key={bus.id} className="transition hover:bg-[#e5c287]/5">
                    <td className="px-5 py-4 font-display text-sm font-bold text-[#fbf0d9]">
                      <div className="flex items-center gap-2">
                        <BusFront className="h-4 w-4 text-[#e5c287]" />
                        {bus.number}
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="font-semibold text-[var(--text-primary)]">{bus.route_name}</div>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {(bus.stops || []).slice(0, 4).map((s, idx) => (
                          <span
                            key={idx}
                            className="rounded-md border border-[var(--border-subtle)] bg-[#0d111b] px-1.5 py-0.5 text-[10px] text-[var(--text-secondary)]"
                          >
                            {s}
                          </span>
                        ))}
                        {(bus.stops?.length || 0) > 4 && (
                          <span className="text-[10px] text-[#e5c287]">+{bus.stops.length - 4} more</span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-[var(--text-secondary)]">
                      <div className="font-medium text-[var(--text-primary)]">{bus.driver_name || 'Unassigned'}</div>
                      {bus.driver_phone && <div className="text-[11px]">{bus.driver_phone}</div>}
                    </td>
                    <td className="px-5 py-4">
                      <div className="mb-1 flex items-center justify-between text-[11px]">
                        <span>
                          {bus.boarded_today}/{bus.capacity}
                        </span>
                        <span className="text-[#e5c287]">{pct}%</span>
                      </div>
                      <div className="h-1.5 w-28 overflow-hidden rounded-full bg-white/10">
                        <div className="h-full rounded-full bg-[#e5c287]" style={{ width: `${pct}%` }} />
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                          st === 'moving'
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : st === 'idle' || st === 'warning'
                              ? 'bg-amber-500/15 text-amber-300'
                              : 'bg-slate-500/15 text-slate-300'
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            st === 'moving' ? 'bg-emerald-400' : st === 'idle' ? 'bg-amber-400' : 'bg-slate-400'
                          }`}
                        />
                        {st === 'moving' ? 'Live Moving' : st === 'idle' ? 'Idle' : 'Offline'}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={onLocateBus}
                          title="Locate in 3D Map"
                          className="rounded-lg border border-[var(--border-subtle)] p-1.5 text-[#e5c287] hover:bg-[#e5c287]/15"
                        >
                          <MapPin className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onEditBus(bus)}
                          title="Edit Bus"
                          className="rounded-lg border border-[var(--border-subtle)] p-1.5 text-sky-300 hover:bg-sky-500/15"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteBus(bus)}
                          title="Remove Bus"
                          className="rounded-lg border border-red-500/25 p-1.5 text-red-300 hover:bg-red-500/15"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-[var(--text-muted)]">
                    No buses match your search filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export function DriversView({ drivers, searchQuery }: { drivers: DriverRecord[]; searchQuery: string }) {
  const q = searchQuery.trim().toLowerCase()
  const filtered = drivers.filter(
    (d) =>
      !q ||
      d.name.toLowerCase().includes(q) ||
      (d.bus_number || '').toLowerCase().includes(q) ||
      (d.route_name || '').toLowerCase().includes(q)
  )

  return (
    <div className="space-y-5 pb-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
          Transportation Drivers
        </h2>
        <p className="text-xs text-[var(--text-secondary)]">
          Registered KRCE drivers, licence verification, route assignments, and live connection state
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((drv) => (
          <div key={drv.id} className="glass-panel rounded-3xl p-5 transition hover:border-[#e5c287]/40">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#e5c287]/30 bg-[#e5c287]/10 text-[#f3d59b]">
                  <UserCheck className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-[var(--text-primary)]">{drv.name}</h3>
                  <p className="font-mono-tech text-[11px] text-[#e5c287]">
                    {drv.licence_no || 'Licence Verified'}
                  </p>
                </div>
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                  drv.is_online ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-500/20 text-slate-300'
                }`}
              >
                {drv.is_online ? 'Online' : 'Offline'}
              </span>
            </div>

            <div className="mt-4 space-y-2 border-t border-[var(--border-subtle)] pt-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[var(--text-muted)]">Assigned Bus</span>
                <span className="font-semibold text-[#fbf0d9]">{drv.bus_number || 'Unassigned'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--text-muted)]">Route Coverage</span>
                <span className="text-[var(--text-primary)]">{drv.route_name || 'Standby'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--text-muted)]">Contact</span>
                <span className="flex items-center gap-1 text-[var(--text-secondary)]">
                  <Phone className="h-3 w-3 text-[#e5c287]" />
                  {drv.phone || '—'}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
