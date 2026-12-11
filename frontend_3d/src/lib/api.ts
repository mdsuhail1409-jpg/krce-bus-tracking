import type {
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
} from '../types/admin'

const SESSION_KEY = 'krce_admin_3d_session'

export function loadStoredSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    return raw ? (JSON.parse(raw) as AuthSession) : null
  } catch {
    return null
  }
}

export function saveStoredSession(session: AuthSession | null) {
  if (!session) {
    localStorage.removeItem(SESSION_KEY)
  } else {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session))
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string
): Promise<T> {
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string> | undefined),
  }
  if (options.body && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json'
  }
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  const res = await fetch(path, { ...options, headers })
  if (!res.ok) {
    let detail = `Request failed (${res.status})`
    try {
      const errData = await res.json()
      detail = errData.detail || errData.message || detail
    } catch {
      // ignore json parse error
    }
    throw new Error(detail)
  }
  return res.json() as Promise<T>
}

export const adminApi = {
  login: (email: string, password: string) =>
    request<AuthSession>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  getStats: (token: string) => request<AdminStats>('/api/admin/stats', {}, token),

  getBuses: (token: string) => request<BusRecord[]>('/api/admin/buses', {}, token),

  createBus: (
    token: string,
    payload: { number: string; route_name: string; driver_id: string; capacity: number; stops: string[] }
  ) =>
    request<{ status: string; bus_id: string }>(
      '/api/admin/buses',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    ),

  updateBus: (
    token: string,
    busId: string,
    payload: { number: string; route_name: string; driver_id: string; capacity: number; stops: string[] }
  ) =>
    request<{ status: string }>(
      `/api/admin/buses/${busId}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      token
    ),

  deleteBus: (token: string, busId: string) =>
    request<{ status: string }>(`/api/admin/buses/${busId}`, { method: 'DELETE' }, token),

  getDrivers: (token: string) => request<DriverRecord[]>('/api/admin/drivers', {}, token),

  getUsers: (token: string, role = '') =>
    request<UserRecord[]>(`/api/admin/users${role ? `?role=${encodeURIComponent(role)}` : ''}`, {}, token),

  toggleUser: (token: string, uid: string) =>
    request<{ status: string; is_active: number }>(`/api/admin/users/${uid}/toggle`, { method: 'POST' }, token),

  deleteUser: (token: string, uid: string) =>
    request<{ status: string; message: string }>(`/api/admin/users/${uid}`, { method: 'DELETE' }, token),

  reassignBus: (token: string, uid: string, busId: string, reason = 'Admin reassignment') =>
    request<{ status: string; new_bus_number: string }>(
      `/api/admin/users/${uid}/assign-bus`,
      { method: 'POST', body: JSON.stringify({ bus_id: busId, reason }) },
      token
    ),

  assignWard: (token: string, uid: string, studentId: string) =>
    request<{ status: string; message: string }>(
      `/api/admin/users/${uid}/assign-ward`,
      { method: 'POST', body: JSON.stringify({ student_id: studentId }) },
      token
    ),

  getRegistrations: (token: string, status: string) =>
    request<RegistrationRecord[]>(`/api/admin/registrations?status=${encodeURIComponent(status)}`, {}, token),

  actionRegistration: (
    token: string,
    payload: { reg_id: string; action: 'approved' | 'rejected'; bus_id?: string; rfid_card?: string; notes?: string; parent_child_id?: string }
  ) =>
    request<{ status: string; message: string }>(
      '/api/admin/registrations/action',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    ),

  getPasswordResets: (token: string, status: string) =>
    request<PasswordResetRecord[]>(`/api/admin/password-resets?status=${encodeURIComponent(status)}`, {}, token),

  actionPasswordReset: (
    token: string,
    reqId: string,
    payload: { action: 'approved' | 'rejected'; temp_password?: string }
  ) =>
    request<{ status: string; message: string; temp_password?: string }>(
      `/api/admin/password-resets/${reqId}/action`,
      { method: 'POST', body: JSON.stringify(payload) },
      token
    ),

  getEmergencies: (token: string) => request<EmergencyRecord[]>('/api/admin/emergencies', {}, token),

  assignEmergencyBackup: (token: string, emergencyId: string, backupBusId: string) =>
    request<{ status: string }>(
      `/api/admin/emergencies/${emergencyId}/assign`,
      { method: 'POST', body: JSON.stringify({ backup_bus_id: backupBusId }) },
      token
    ),

  resolveEmergency: (token: string, emergencyId: string) =>
    request<{ status: string }>(`/api/admin/emergencies/${emergencyId}/resolve`, { method: 'POST' }, token),

  resolveAllEmergencies: (token: string) =>
    request<{ status: string }>('/api/admin/emergencies/resolve-all', { method: 'POST' }, token),

  getAttendance: (token: string, dateFilter = '', busId = '') => {
    const params = new URLSearchParams()
    if (dateFilter) params.set('date_filter', dateFilter)
    if (busId) params.set('bus_id', busId)
    const qs = params.toString()
    return request<AttendanceRecord[]>(`/api/admin/attendance${qs ? `?${qs}` : ''}`, {}, token)
  },

  getAlerts: (token: string) => request<AlertRecord[]>('/api/admin/alerts', {}, token),

  sendAlert: (
    token: string,
    payload: { title: string; message: string; alert_type: string; target_role: string; target_bus: string }
  ) =>
    request<{ status: string; alert_id: string }>(
      '/api/admin/alerts',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    ),

  resolveAlert: (token: string, alertId: string) =>
    request<{ status: string }>(`/api/admin/alerts/${alertId}/resolve`, { method: 'POST' }, token),
}

export function buildWsUrl(token: string): string {
  const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
  return `${proto}//${window.location.host}/ws?token=${encodeURIComponent(token)}`
}
