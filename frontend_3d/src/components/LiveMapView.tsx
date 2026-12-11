import { useState } from 'react'
import { BusFront, Navigation, Users } from 'lucide-react'
import type { BusRecord } from '../types/admin'
import { GoogleFleetMap3D } from './GoogleFleetMap3D'
import { soundFX } from '../lib/sound'

export function LiveMapView({ buses }: { buses: BusRecord[] }) {
  const [selectedBusId, setSelectedBusId] = useState<string | null>(buses[0]?.id || null)
  const selectedBus = buses.find((b) => b.id === selectedBusId) || buses[0]

  const movingCount = buses.filter((b) => b.live?.status === 'moving').length
  const totalOnboard = buses.reduce((acc, b) => acc + (b.boarded_today || 0), 0)

  return (
    <div className="space-y-4 pb-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
            Live Fleet Tracker 3D
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Interactive 3D Trichy & KRCE Campus corridor — drag to orbit, scroll to zoom, click any bus to inspect
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="glass-panel rounded-2xl px-4 py-2 text-xs">
            <span className="text-[var(--text-muted)]">Total On-Board: </span>
            <span className="font-display font-bold text-[#f3d59b]">{totalOnboard}</span>
          </div>
          <div className="glass-panel rounded-2xl px-4 py-2 text-xs">
            <span className="text-[var(--text-muted)]">Moving: </span>
            <span className="font-display font-bold text-emerald-400">{movingCount}</span>
          </div>
          <div className="glass-panel rounded-2xl px-4 py-2 text-xs">
            <span className="text-[var(--text-muted)]">Idle / Offline: </span>
            <span className="font-display font-bold text-slate-300">{buses.length - movingCount}</span>
          </div>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Active Fleet Selector Panel */}
        <div className="glass-panel flex h-[600px] min-h-0 flex-col rounded-3xl p-4 lg:col-span-4">
          <div className="mb-3 flex shrink-0 items-center justify-between">
            <span className="font-display text-sm font-bold text-[#fbf0d9]">
              Active Fleet ({buses.length})
            </span>
            <span className="text-[11px] text-[var(--text-muted)]">Select bus</span>
          </div>

          <div
            data-lenis-prevent
            className="min-h-0 flex-1 space-y-2.5 overflow-y-auto overscroll-contain pr-1.5"
          >
            {buses.map((bus) => {
              const isSelected = bus.id === selectedBus?.id
              const st = bus.live?.status || 'offline'
              return (
                <button
                  key={bus.id}
                  type="button"
                  onClick={() => {
                    soundFX.playClick()
                    setSelectedBusId(bus.id)
                  }}
                  className={`w-full rounded-2xl border p-3.5 text-left transition ${isSelected
                    ? 'border-[#e5c287] bg-[#e5c287]/12 shadow-[0_0_24px_-8px_rgba(229,194,135,0.45)]'
                    : 'border-[var(--border-subtle)] bg-[#0c1018]/75 hover:border-[#e5c287]/35'
                    }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 font-display text-sm font-bold text-[var(--text-primary)]">
                      <BusFront className="h-4 w-4 text-[#e5c287]" />
                      {bus.number}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${st === 'moving'
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : st === 'idle' || st === 'warning'
                          ? 'bg-amber-500/20 text-amber-300'
                          : 'bg-slate-500/20 text-slate-300'
                        }`}
                    >
                      {st === 'moving' ? `${Math.round(bus.live?.speed || 0)} km/h` : st === 'idle' ? 'Idle' : 'ESP32 Offline'}
                    </span>
                  </div>
                  <div className="mt-1 text-xs text-[var(--text-secondary)]">{bus.route_name}</div>
                  <div className="mt-2 flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                    <span className="flex items-center gap-1">
                      <Users className="h-3 w-3" /> {bus.boarded_today}/{bus.capacity}
                    </span>
                    <span className="flex items-center gap-1 text-[#e5c287]">
                      <Navigation className="h-3 w-3" /> {bus.stops?.length || 0} stops
                    </span>
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* 3D Interactive Map Canvas */}
        <div className="lg:col-span-8">
          <GoogleFleetMap3D
            buses={buses}
            selectedBusId={selectedBusId}
            onSelectBus={(b) => setSelectedBusId(b.id)}
            heightClass="h-[600px]"
          />
        </div>
      </div>
    </div>
  )
}
