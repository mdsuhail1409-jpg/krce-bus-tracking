import { useCallback, useEffect, useRef, useState } from 'react'
import Lenis from 'lenis'
import { AnimatePresence, motion } from 'motion/react'
import {
  adminApi,
  buildWsUrl,
  loadStoredSession,
  saveStoredSession,
} from './lib/api'
import { soundFX } from './lib/sound'
import type {
  AdminSection,
  AdminStats,
  AlertRecord,
  AttendanceRecord,
  AuthSession,
  BusRecord,
  DriverRecord,
  EmergencyRecord,
  PasswordResetRecord,
  RegistrationRecord,
  UserRecord,
} from './types/admin'
import { LoginView } from './components/LoginView'
import { Sidebar } from './components/Sidebar'
import { TopBar } from './components/TopBar'
import { DashboardView } from './components/DashboardView'
import { LiveMapView } from './components/LiveMapView'
import { BusesView, DriversView } from './components/BusesDriversViews'
import {
  PasswordResetsView,
  RegistrationsView,
  UsersView,
} from './components/UsersApprovalsViews'
import {
  AlertsView,
  AttendanceView,
  EmergenciesView,
} from './components/OperationsViews'
import { BusFormModal, SendAlertModal } from './components/Modals'
import { AmbientWavesOGL } from './components/AmbientWavesOGL'

const EMPTY_STATS: AdminStats = {
  total_students: 0,
  active_buses: 0,
  boarded_today: 0,
  pending_regs: 0,
  total_drivers: 0,
  active_alerts: 0,
  live_buses: 0,
}

export default function App() {
  const [session, setSession] = useState<AuthSession | null>(() => loadStoredSession())
  const [section, setSection] = useState<AdminSection>('dashboard')
  const [isLight, setIsLight] = useState(false)
  const [muted, setMuted] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [refreshing, setRefreshing] = useState(false)
  const [toast, setToast] = useState<{ msg: string; tone: 'ok' | 'err' } | null>(null)

  const [stats, setStats] = useState<AdminStats>(EMPTY_STATS)
  const [buses, setBuses] = useState<BusRecord[]>([])
  const [drivers, setDrivers] = useState<DriverRecord[]>([])
  const [users, setUsers] = useState<UserRecord[]>([])
  const [registrations, setRegistrations] = useState<RegistrationRecord[]>([])
  const [regTab, setRegTab] = useState<'pending' | 'approved' | 'rejected'>('pending')
  const [passwordResets, setPasswordResets] = useState<PasswordResetRecord[]>([])
  const [passTab, setPassTab] = useState<'pending' | 'approved' | 'all'>('pending')
  const [emergencies, setEmergencies] = useState<EmergencyRecord[]>([])
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([])
  const [attDate, setAttDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [attBus, setAttBus] = useState('')
  const [alerts, setAlerts] = useState<AlertRecord[]>([])

  const [busModalOpen, setBusModalOpen] = useState(false)
  const [editingBus, setEditingBus] = useState<BusRecord | null>(null)
  const [alertModalOpen, setAlertModalOpen] = useState(false)

  const wsRef = useRef<WebSocket | null>(null)

  const showToast = useCallback((msg: string, tone: 'ok' | 'err' = 'ok') => {
    setToast({ msg, tone })
    setTimeout(() => setToast((cur) => (cur?.msg === msg ? null : cur)), 3400)
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle('light', isLight)
    document.documentElement.classList.toggle('dark', !isLight)
  }, [isLight])

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
      prevent: (node: HTMLElement) => {
        let el: HTMLElement | null = node
        while (el) {
          if (el.hasAttribute('data-lenis-prevent') || el.classList.contains('gm-style')) {
            return true
          }
          const style = window.getComputedStyle(el)
          const overflowY = style.overflowY
          if ((overflowY === 'auto' || overflowY === 'scroll') && el.scrollHeight > el.clientHeight) {
            return true
          }
          el = el.parentElement
        }
        return false
      },
    })
    let rafId = 0
    function raf(time: number) {
      lenis.raf(time)
      rafId = requestAnimationFrame(raf)
    }
    rafId = requestAnimationFrame(raf)
    return () => {
      cancelAnimationFrame(rafId)
      lenis.destroy()
    }
  }, [])

  const syncAll = useCallback(
    async (tok: string) => {
      setRefreshing(true)
      try {
        const [st, bs, drvs, usrs, regs, pwds, ems, alts, atts] = await Promise.all([
          adminApi.getStats(tok),
          adminApi.getBuses(tok),
          adminApi.getDrivers(tok),
          adminApi.getUsers(tok),
          adminApi.getRegistrations(tok, regTab),
          adminApi.getPasswordResets(tok, passTab),
          adminApi.getEmergencies(tok),
          adminApi.getAlerts(tok),
          adminApi.getAttendance(tok, attDate, attBus),
        ])
        setStats(st)
        setBuses(bs)
        setDrivers(drvs)
        setUsers(usrs)
        setRegistrations(regs)
        setPasswordResets(pwds)
        setEmergencies(ems)
        setAlerts(alts)
        setAttendance(atts)
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Sync failed'
        if (msg.includes('401')) {
          saveStoredSession(null)
          setSession(null)
        } else {
          showToast(msg, 'err')
        }
      } finally {
        setRefreshing(false)
      }
    },
    [regTab, passTab, attDate, attBus, showToast]
  )

  useEffect(() => {
    if (!session?.token) return
    syncAll(session.token)
  }, [session?.token, syncAll])

  useEffect(() => {
    if (!session?.token) return
    let active = true

    const connect = () => {
      if (!active) return
      const ws = new WebSocket(buildWsUrl(session.token))
      wsRef.current = ws
      ws.onmessage = (ev) => {
        try {
          const data = JSON.parse(ev.data)
          if (data.type === 'gps_update' && data.bus_id) {
            setBuses((prev) =>
              prev.map((b) =>
                b.id === data.bus_id
                  ? {
                    ...b,
                    live: {
                      ...(b.live || { bus_id: b.id }),
                      lat: data.lat,
                      lon: data.lon,
                      speed: data.speed,
                      heading: data.heading,
                      passengers: data.passengers,
                      status: data.status || 'moving',
                    },
                  }
                  : b
              )
            )
          } else if (data.type === 'alert' || data.type === 'emergency_reported' || data.type === 'emergency_update') {
            soundFX.playAlert()
            syncAll(session.token)
          }
        } catch {
          // ignore
        }
      }
      ws.onclose = () => {
        if (active) setTimeout(connect, 5000)
      }
    }

    connect()
    return () => {
      active = false
      wsRef.current?.close()
    }
  }, [session?.token, syncAll])

  if (!session) {
    return (
      <LoginView
        onSuccess={(auth) => {
          saveStoredSession(auth)
          setSession(auth)
        }}
      />
    )
  }

  const token = session.token
  const activeEmergCount = emergencies.filter((e) => e.status !== 'resolved' && e.status !== 'rejected').length
  const unresolvedAlertCount = alerts.filter((a) => !a.is_resolved).length

  const handleExportAttendance = () => {
    const header = ['Student Name', 'College ID', 'Bus', 'Route', 'Tap Type', 'Stop', 'Time', 'Date']
    const rows = attendance.map((r) => [
      r.student_name,
      r.college_id || '',
      r.bus_number || r.bus_id,
      r.route_name || '',
      r.tap_type,
      r.stop_name || '',
      r.tap_time,
      r.date,
    ])
    const csv = [header, ...rows].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `krce_attendance_${attDate || 'all'}.csv`
    a.click()
    URL.revokeObjectURL(url)
    showToast('Attendance CSV exported')
  }

  return (
    <div className="relative min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <AmbientWavesOGL className="fixed inset-0 z-0 opacity-60" />

      <Sidebar
        active={section}
        onSelect={setSection}
        isLight={isLight}
        onToggleTheme={() => setIsLight((v) => !v)}
        muted={muted}
        onToggleMute={() => {
          const next = !muted
          soundFX.muted = next
          setMuted(next)
        }}
        badges={{
          registrations: stats.pending_regs,
          passwords: passwordResets.filter((p) => p.status === 'pending').length,
          emergencies: activeEmergCount,
          alerts: unresolvedAlertCount,
        }}
      />

      <div className="relative z-10 pl-[238px]">
        <TopBar
          session={session}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          unreadAlerts={unresolvedAlertCount}
          onNavigate={setSection}
          onRefresh={() => syncAll(token)}
          refreshing={refreshing}
          onLogout={() => {
            saveStoredSession(null)
            setSession(null)
          }}
        />

        <main className="px-6 pt-5">
          <AnimatePresence mode="wait">
            <motion.div
              key={section}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
            >
              {section === 'dashboard' && (
                <DashboardView
                  session={session}
                  stats={stats}
                  buses={buses}
                  alerts={alerts}
                  emergencies={emergencies}
                  attendance={attendance}
                  onNavigate={setSection}
                  onOpenAddBus={() => {
                    setEditingBus(null)
                    setBusModalOpen(true)
                  }}
                  onOpenSendAlert={() => setAlertModalOpen(true)}
                  onExportCsv={handleExportAttendance}
                />
              )}

              {section === 'map' && <LiveMapView buses={buses} />}

              {section === 'buses' && (
                <BusesView
                  buses={buses}
                  searchQuery={searchQuery}
                  onAddBus={() => {
                    setEditingBus(null)
                    setBusModalOpen(true)
                  }}
                  onEditBus={(b) => {
                    setEditingBus(b)
                    setBusModalOpen(true)
                  }}
                  onDeleteBus={async (b) => {
                    if (!confirm(`Remove bus ${b.number}?`)) return
                    await adminApi.deleteBus(token, b.id)
                    showToast(`Removed bus ${b.number}`)
                    syncAll(token)
                  }}
                  onLocateBus={() => setSection('map')}
                />
              )}

              {section === 'drivers' && <DriversView drivers={drivers} searchQuery={searchQuery} />}

              {section === 'users' && (
                <UsersView
                  users={users}
                  buses={buses}
                  searchQuery={searchQuery}
                  onToggleUser={async (uid) => {
                    await adminApi.toggleUser(token, uid)
                    showToast('User status updated')
                    syncAll(token)
                  }}
                  onDeleteUser={async (usr) => {
                    if (!confirm(`Permanently delete ${usr.name}?`)) return
                    await adminApi.deleteUser(token, usr.id)
                    showToast(`Deleted ${usr.name}`)
                    syncAll(token)
                  }}
                  onAssignBus={async (uid, busId) => {
                    const res = await adminApi.reassignBus(token, uid, busId)
                    showToast(`Assigned to ${res.new_bus_number}`)
                    syncAll(token)
                  }}
                />
              )}

              {section === 'registrations' && (
                <RegistrationsView
                  registrations={registrations}
                  activeTab={regTab}
                  onTabChange={async (tab) => {
                    setRegTab(tab)
                    setRegistrations(await adminApi.getRegistrations(token, tab))
                  }}
                  onAction={async (regId, action) => {
                    await adminApi.actionRegistration(token, { reg_id: regId, action })
                    soundFX.playChime()
                    showToast(`Registration ${action}`)
                    syncAll(token)
                  }}
                />
              )}

              {section === 'passwords' && (
                <PasswordResetsView
                  resets={passwordResets}
                  activeTab={passTab}
                  onTabChange={async (tab) => {
                    setPassTab(tab)
                    setPasswordResets(await adminApi.getPasswordResets(token, tab))
                  }}
                  onAction={async (reqId, action) => {
                    const res = await adminApi.actionPasswordReset(token, reqId, { action })
                    soundFX.playChime()
                    showToast(res.message)
                    syncAll(token)
                  }}
                />
              )}

              {section === 'emergencies' && (
                <EmergenciesView
                  emergencies={emergencies}
                  onResolve={async (id) => {
                    await adminApi.resolveEmergency(token, id)
                    soundFX.playChime()
                    showToast('Emergency marked resolved')
                    syncAll(token)
                  }}
                  onResolveAll={async () => {
                    await adminApi.resolveAllEmergencies(token)
                    soundFX.playChime()
                    showToast('All active emergencies resolved')
                    syncAll(token)
                  }}
                  onAssignBackup={async (emergId, backupBusId) => {
                    await adminApi.assignEmergencyBackup(token, emergId, backupBusId)
                    soundFX.playChime()
                    showToast('Backup bus dispatched')
                    syncAll(token)
                  }}
                />
              )}

              {section === 'attendance' && (
                <AttendanceView
                  attendance={attendance}
                  buses={buses}
                  dateFilter={attDate}
                  busFilter={attBus}
                  onFilterChange={async (d, b) => {
                    setAttDate(d)
                    setAttBus(b)
                    setAttendance(await adminApi.getAttendance(token, d, b))
                  }}
                  onExport={handleExportAttendance}
                />
              )}

              {section === 'alerts' && (
                <AlertsView
                  alerts={alerts}
                  onOpenSendAlert={() => setAlertModalOpen(true)}
                  onResolveAlert={async (id) => {
                    await adminApi.resolveAlert(token, id)
                    soundFX.playChime()
                    showToast('Alert resolved')
                    syncAll(token)
                  }}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {busModalOpen && (
        <BusFormModal
          initialBus={editingBus}
          drivers={drivers}
          onClose={() => setBusModalOpen(false)}
          onSave={async (payload) => {
            if (editingBus) {
              await adminApi.updateBus(token, editingBus.id, payload)
              showToast(`Updated ${payload.number}`)
            } else {
              await adminApi.createBus(token, payload)
              showToast(`Added bus ${payload.number}`)
            }
            soundFX.playChime()
            syncAll(token)
          }}
        />
      )}

      {alertModalOpen && (
        <SendAlertModal
          buses={buses}
          onClose={() => setAlertModalOpen(false)}
          onSend={async (payload) => {
            await adminApi.sendAlert(token, payload)
            soundFX.playChime()
            showToast('Alert broadcast sent')
            syncAll(token)
          }}
        />
      )}

      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 rounded-2xl border px-4 py-2.5 text-xs font-semibold shadow-2xl backdrop-blur-xl ${toast.tone === 'err'
            ? 'border-red-500/40 bg-red-950/90 text-red-200'
            : 'border-[#e5c287]/45 bg-[#121622]/95 text-[#fbf0d9]'
            }`}
        >
          {toast.msg}
        </div>
      )}
    </div>
  )
}

