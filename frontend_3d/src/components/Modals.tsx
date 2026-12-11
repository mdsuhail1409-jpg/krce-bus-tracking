import { useState } from 'react'
import { X } from 'lucide-react'
import type { BusRecord, DriverRecord } from '../types/admin'

export function BusFormModal({
  initialBus,
  drivers,
  onClose,
  onSave,
}: {
  initialBus: BusRecord | null
  drivers: DriverRecord[]
  onClose: () => void
  onSave: (payload: {
    number: string
    route_name: string
    driver_id: string
    capacity: number
    stops: string[]
  }) => Promise<void>
}) {
  const [number, setNumber] = useState(initialBus?.number || '')
  const [routeName, setRouteName] = useState(initialBus?.route_name || '')
  const [driverId, setDriverId] = useState(initialBus?.driver_id || '')
  const [capacity, setCapacity] = useState(initialBus?.capacity || 50)
  const [stopsRaw, setStopsRaw] = useState((initialBus?.stops || ['KRCE Campus']).join(', '))
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const stops = stopsRaw
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
      await onSave({ number, route_name: routeName, driver_id: driverId, capacity: Number(capacity), stops })
      onClose()
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="glass-panel w-full max-w-lg rounded-3xl p-6">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-bold text-[#fbf0d9]">
            {initialBus ? `Edit ${initialBus.number}` : 'Register New Bus'}
          </h3>
          <button type="button" onClick={onClose} className="text-[var(--text-muted)] hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-[#e5c287]">Bus Number</label>
              <input
                required
                value={number}
                onChange={(e) => setNumber(e.target.value)}
                placeholder="TN-08"
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#0c1018] px-3 py-2 text-[var(--text-primary)]"
              />
            </div>
            <div>
              <label className="mb-1 block text-[#e5c287]">Seat Capacity</label>
              <input
                type="number"
                min={1}
                max={150}
                required
                value={capacity}
                onChange={(e) => setCapacity(Number(e.target.value))}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#0c1018] px-3 py-2 text-[var(--text-primary)]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[#e5c287]">Route Name</label>
            <input
              required
              value={routeName}
              onChange={(e) => setRouteName(e.target.value)}
              placeholder="Thillai Nagar — KRCE Campus"
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#0c1018] px-3 py-2 text-[var(--text-primary)]"
            />
          </div>

          <div>
            <label className="mb-1 block text-[#e5c287]">Assigned Driver</label>
            <select
              value={driverId}
              onChange={(e) => setDriverId(e.target.value)}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#0c1018] px-3 py-2 text-[var(--text-primary)]"
            >
              <option value="">Unassigned</option>
              {drivers.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} ({d.phone || d.id})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[#e5c287]">Route Stops (comma-separated)</label>
            <textarea
              rows={2}
              value={stopsRaw}
              onChange={(e) => setStopsRaw(e.target.value)}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#0c1018] px-3 py-2 text-[var(--text-primary)]"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[var(--border-subtle)] px-4 py-2 text-[var(--text-secondary)]"
            >
              Cancel
            </button>
            <button type="submit" disabled={saving} className="gold-pill-active rounded-xl px-5 py-2 font-bold">
              {saving ? 'Saving...' : 'Save Bus'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export function SendAlertModal({
  buses,
  onClose,
  onSend,
}: {
  buses: BusRecord[]
  onClose: () => void
  onSend: (payload: {
    title: string
    message: string
    alert_type: string
    target_role: string
    target_bus: string
  }) => Promise<void>
}) {
  const [title, setTitle] = useState('')
  const [message, setMessage] = useState('')
  const [alertType, setAlertType] = useState('warning')
  const [targetRole, setTargetRole] = useState('all')
  const [targetBus, setTargetBus] = useState('')
  const [sending, setSending] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSending(true)
    try {
      await onSend({ title, message, alert_type: alertType, target_role: targetRole, target_bus: targetBus })
      onClose()
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="glass-panel w-full max-w-lg rounded-3xl p-6">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-bold text-[#fbf0d9]">Broadcast Fleet Alert</h3>
          <button type="button" onClick={onClose} className="text-[var(--text-muted)] hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5 text-xs">
          <div>
            <label className="mb-1 block text-[#e5c287]">Alert Title</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Route Delay Advisory"
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#0c1018] px-3 py-2 text-[var(--text-primary)]"
            />
          </div>
          <div>
            <label className="mb-1 block text-[#e5c287]">Message</label>
            <textarea
              required
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Enter broadcast details..."
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#0c1018] px-3 py-2 text-[var(--text-primary)]"
            />
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="mb-1 block text-[#e5c287]">Severity</label>
              <select
                value={alertType}
                onChange={(e) => setAlertType(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#0c1018] px-2.5 py-2 text-[var(--text-primary)]"
              >
                <option value="info">Info</option>
                <option value="warning">Warning</option>
                <option value="danger">Emergency</option>
                <option value="success">Resolved</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[#e5c287]">Audience</label>
              <select
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#0c1018] px-2.5 py-2 text-[var(--text-primary)]"
              >
                <option value="all">All Users</option>
                <option value="student">Students</option>
                <option value="parent">Parents</option>
                <option value="driver">Drivers</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[#e5c287]">Target Bus</label>
              <select
                value={targetBus}
                onChange={(e) => setTargetBus(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#0c1018] px-2.5 py-2 text-[var(--text-primary)]"
              >
                <option value="">All Buses</option>
                {buses.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.number}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[var(--border-subtle)] px-4 py-2 text-[var(--text-secondary)]"
            >
              Cancel
            </button>
            <button type="submit" disabled={sending} className="gold-pill-active rounded-xl px-5 py-2 font-bold">
              {sending ? 'Broadcasting...' : 'Broadcast Now'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
