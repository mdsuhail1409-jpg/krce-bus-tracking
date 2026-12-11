import { useState } from 'react'
import { Bus, CheckCircle2, Download, KeyRound, Power, Trash2, UserPlus, XCircle } from 'lucide-react'
import type { BusRecord, PasswordResetRecord, RegistrationRecord, UserRecord } from '../types/admin'
import { soundFX } from '../lib/sound'

export function UsersView({
  users,
  buses,
  searchQuery,
  onToggleUser,
  onDeleteUser,
  onAssignBus,
}: {
  users: UserRecord[]
  buses: BusRecord[]
  searchQuery: string
  onToggleUser: (uid: string) => void
  onDeleteUser: (usr: UserRecord) => void
  onAssignBus: (uid: string, busId: string) => Promise<void>
}) {
  const [roleFilter, setRoleFilter] = useState('all')
  const [editingUser, setEditingUser] = useState<UserRecord | null>(null)
  const [selectedBusId, setSelectedBusId] = useState('')

  const q = searchQuery.trim().toLowerCase()
  const filtered = users.filter((u) => {
    const matchesRole = roleFilter === 'all' || u.role === roleFilter
    const matchesQuery =
      !q ||
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      (u.college_id || '').toLowerCase().includes(q) ||
      (u.bus_number || '').toLowerCase().includes(q)
    return matchesRole && matchesQuery
  })

  const exportCsv = () => {
    soundFX.playClick()
    const header = ['Name', 'Role', 'College ID', 'Email', 'Bus', 'RFID', 'Status']
    const rows = filtered.map((u) => [
      u.name,
      u.role,
      u.college_id || '',
      u.email,
      u.bus_number || '',
      u.rfid_card || '',
      u.is_active ? 'Active' : 'Inactive',
    ])
    const csv = [header, ...rows].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'krce_users_directory.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-5 pb-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
            Students &amp; Staff Directory
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Manage campus commuters, RFID smart cards, parent ward links, and route reassignments
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-primary)] focus:border-[#e5c287] focus:outline-none"
          >
            <option value="all">All Roles ({users.length})</option>
            <option value="student">Students</option>
            <option value="staff">Staff</option>
            <option value="parent">Parents</option>
            <option value="driver">Drivers</option>
            <option value="committee">Committee</option>
            <option value="admin">Admin</option>
          </select>

          <button
            type="button"
            onClick={exportCsv}
            className="flex items-center gap-1.5 rounded-xl border border-[#e5c287]/35 bg-[#e5c287]/12 px-3.5 py-2 text-xs font-semibold text-[#f3d59b] hover:bg-[#e5c287]/20"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      <div className="glass-panel overflow-hidden rounded-3xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[#0c1018]/75 text-[11px] uppercase tracking-wider text-[#e5c287]">
                <th className="px-5 py-3.5">Member</th>
                <th className="px-5 py-3.5">Role</th>
                <th className="px-5 py-3.5">College ID / RFID</th>
                <th className="px-5 py-3.5">Assigned Route</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {filtered.map((usr) => (
                <tr key={usr.id} className="transition hover:bg-[#e5c287]/5">
                  <td className="px-5 py-3.5">
                    <div className="font-semibold text-[var(--text-primary)]">{usr.name}</div>
                    <div className="text-[11px] text-[var(--text-muted)]">{usr.email}</div>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="rounded-full border border-[#e5c287]/25 bg-[#e5c287]/10 px-2.5 py-0.5 text-[10px] font-semibold capitalize text-[#f3d59b]">
                      {usr.role}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 font-mono-tech text-[11px] text-[var(--text-secondary)]">
                    <div>{usr.college_id || usr.id}</div>
                    {usr.rfid_card && <div className="text-[10px] text-sky-300">RFID: {usr.rfid_card}</div>}
                  </td>
                  <td className="px-5 py-3.5 text-[var(--text-secondary)]">
                    <div className="font-medium text-[var(--text-primary)]">{usr.bus_number || '—'}</div>
                    {usr.route_name && <div className="text-[11px]">{usr.route_name}</div>}
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                        usr.is_active ? 'bg-emerald-500/15 text-emerald-300' : 'bg-red-500/15 text-red-300'
                      }`}
                    >
                      {usr.is_active ? 'Active' : 'Disabled'}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      {['student', 'staff', 'parent', 'passenger'].includes(usr.role) && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingUser(usr)
                            setSelectedBusId(usr.bus_id || buses[0]?.id || '')
                          }}
                          title="Change Bus"
                          className="rounded-lg border border-[var(--border-subtle)] px-2 py-1 text-[11px] text-[#f3d59b] hover:bg-[#e5c287]/15"
                        >
                          <Bus className="inline h-3.5 w-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onToggleUser(usr.id)}
                        title={usr.is_active ? 'Deactivate' : 'Activate'}
                        className="rounded-lg border border-[var(--border-subtle)] p-1.5 text-amber-300 hover:bg-amber-500/15"
                      >
                        <Power className="h-3.5 w-3.5" />
                      </button>
                      {usr.role !== 'admin' && (
                        <button
                          type="button"
                          onClick={() => onDeleteUser(usr)}
                          title="Delete User"
                          className="rounded-lg border border-red-500/25 p-1.5 text-red-300 hover:bg-red-500/15"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Change Bus Modal */}
      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="glass-panel w-full max-w-md rounded-3xl p-6">
            <h3 className="font-display text-lg font-bold text-[#fbf0d9]">
              Reassign Bus for {editingUser.name}
            </h3>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Updates commuter route assignment and syncs linked parent tracking.
            </p>
            <select
              value={selectedBusId}
              onChange={(e) => setSelectedBusId(e.target.value)}
              className="mt-4 w-full rounded-xl border border-[var(--border-subtle)] bg-[#0c1018] px-3.5 py-2.5 text-xs text-[var(--text-primary)]"
            >
              {buses.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.number} — {b.route_name}
                </option>
              ))}
            </select>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="rounded-xl border border-[var(--border-subtle)] px-4 py-2 text-xs text-[var(--text-secondary)]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  await onAssignBus(editingUser.id, selectedBusId)
                  setEditingUser(null)
                }}
                className="gold-pill-active rounded-xl px-4 py-2 text-xs font-bold"
              >
                Save Assignment
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export function RegistrationsView({
  registrations,
  activeTab,
  onTabChange,
  onAction,
}: {
  registrations: RegistrationRecord[]
  activeTab: 'pending' | 'approved' | 'rejected'
  onTabChange: (t: 'pending' | 'approved' | 'rejected') => void
  onAction: (regId: string, action: 'approved' | 'rejected') => Promise<void>
}) {
  return (
    <div className="space-y-5 pb-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
            Registration Approvals Center
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Review student, staff, and parent onboarding requests and auto-sync to Auth
          </p>
        </div>

        <div className="flex rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-1">
          {(['pending', 'approved', 'rejected'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => {
                soundFX.playClick()
                onTabChange(tab)
              }}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold capitalize transition ${
                activeTab === tab ? 'gold-pill-active' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {registrations.length === 0 ? (
        <div className="glass-panel flex flex-col items-center justify-center rounded-3xl py-16 text-center">
          <UserPlus className="h-10 w-10 text-[#e5c287]/55" />
          <p className="mt-3 text-sm font-medium text-[var(--text-primary)]">
            No {activeTab} registration requests.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {registrations.map((reg) => (
            <div key={reg.id} className="glass-panel rounded-3xl p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-display text-base font-bold text-[#fbf0d9]">{reg.name}</h3>
                  <p className="text-xs text-[var(--text-secondary)]">{reg.email}</p>
                </div>
                <span className="rounded-full border border-[#e5c287]/30 bg-[#e5c287]/10 px-2.5 py-0.5 text-[10px] font-semibold capitalize text-[#f3d59b]">
                  {reg.role}
                </span>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-[var(--text-secondary)]">
                <div>College ID: {reg.college_id || '—'}</div>
                <div>Requested Bus: {reg.requested_bus || '—'}</div>
              </div>
              {activeTab === 'pending' && (
                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={() => onAction(reg.id, 'approved')}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-500/20 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/30"
                  >
                    <CheckCircle2 className="h-4 w-4" /> Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => onAction(reg.id, 'rejected')}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-red-500/15 py-2 text-xs font-semibold text-red-300 hover:bg-red-500/25"
                  >
                    <XCircle className="h-4 w-4" /> Reject
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export function PasswordResetsView({
  resets,
  activeTab,
  onTabChange,
  onAction,
}: {
  resets: PasswordResetRecord[]
  activeTab: 'pending' | 'approved' | 'all'
  onTabChange: (t: 'pending' | 'approved' | 'all') => void
  onAction: (reqId: string, action: 'approved' | 'rejected') => Promise<void>
}) {
  return (
    <div className="space-y-5 pb-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
            Password Reset Requests
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Approve temporary password resets and terminate stale sessions securely
          </p>
        </div>

        <div className="flex rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-1">
          {(['pending', 'approved', 'all'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => {
                soundFX.playClick()
                onTabChange(tab)
              }}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold capitalize transition ${
                activeTab === tab ? 'gold-pill-active' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {tab === 'all' ? 'All History' : tab}
            </button>
          ))}
        </div>
      </div>

      {resets.length === 0 ? (
        <div className="glass-panel flex flex-col items-center justify-center rounded-3xl py-16 text-center">
          <KeyRound className="h-10 w-10 text-[#e5c287]/55" />
          <p className="mt-3 text-sm font-medium text-[var(--text-primary)]">
            No {activeTab === 'all' ? '' : activeTab} password reset requests.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {resets.map((req) => (
            <div key={req.id} className="glass-panel rounded-3xl p-5">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-display text-base font-bold text-[#fbf0d9]">
                    {req.name || req.email}
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)]">{req.email}</p>
                </div>
                <span className="rounded-full border border-[#e5c287]/30 px-2.5 py-0.5 text-[10px] capitalize text-[#f3d59b]">
                  {req.status}
                </span>
              </div>
              {req.temp_password && (
                <div className="mt-2 font-mono-tech text-xs text-emerald-300">
                  Temp Password: {req.temp_password}
                </div>
              )}
              {req.status === 'pending' && (
                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={() => onAction(req.id, 'approved')}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-500/20 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/30"
                  >
                    Approve Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => onAction(req.id, 'rejected')}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-red-500/15 py-2 text-xs font-semibold text-red-300 hover:bg-red-500/25"
                  >
                    Reject
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
