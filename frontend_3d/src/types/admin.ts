export type AdminSection =
  | 'dashboard'
  | 'map'
  | 'buses'
  | 'drivers'
  | 'users'
  | 'registrations'
  | 'passwords'
  | 'emergencies'
  | 'attendance'
  | 'alerts'

export interface AuthSession {
  token: string
  refresh_token?: string
  user_id: string
  name: string
  role: string
}

export interface AdminStats {
  total_students: number
  active_buses: number
  boarded_today: number
  pending_regs: number
  total_drivers: number
  active_alerts: number
  live_buses: number
}

export interface BusLiveState {
  bus_id: string
  driver_id?: string
  driver_name?: string
  lat: number
  lon: number
  speed: number
  heading: number
  passengers: number
  updated_at?: number
  status: 'moving' | 'idle' | 'warning' | 'offline' | string
  direction?: string
  destination_stop?: string
  remaining_stops?: string[]
}

export interface BusRecord {
  id: string
  number: string
  route_name: string
  driver_id?: string | null
  driver_name?: string | null
  driver_phone?: string | null
  capacity: number
  stops: string[]
  is_active: number
  boarded_today: number
  live?: BusLiveState | null
}

export interface DriverRecord {
  id: string
  name: string
  email?: string
  phone?: string
  licence_no?: string
  bus_id?: string | null
  bus_number?: string | null
  route_name?: string | null
  is_online?: boolean
  is_active?: number
}

export interface UserRecord {
  id: string
  name: string
  email: string
  phone?: string
  role: string
  college_id?: string
  rfid_card?: string
  bus_id?: string | null
  bus_number?: string | null
  route_name?: string | null
  parent_of?: string | null
  ward_name?: string | null
  ward_college_id?: string | null
  ward_bus_number?: string | null
  is_active: number
  is_online?: boolean
}

export interface RegistrationRecord {
  id: string
  name: string
  email: string
  phone?: string
  role: string
  college_id?: string
  rfid_card?: string
  requested_bus?: string
  parent_child_id?: string
  status: 'pending' | 'approved' | 'rejected' | string
  submitted_at?: string
  reviewed_by?: string
  reviewed_at?: string
  notes?: string
}

export interface PasswordResetRecord {
  id: string
  user_id?: string
  name?: string
  email: string
  role?: string
  reason?: string
  status: 'pending' | 'approved' | 'rejected' | string
  requested_at?: string
  temp_password?: string | null
  reviewed_by?: string
  reviewed_at?: string
}

export interface EmergencyRecommendation {
  bus_id: string
  bus_number: string
  driver_id?: string
  driver_name?: string
  distance_km: number
  eta_minutes: number
  available_seats: number
  status: string
  has_enough_seats: boolean
}

export interface EmergencyTimelineItem {
  status: string
  ts: string
  msg: string
}

export interface EmergencyRecord {
  id: string
  bus_id: string
  bus_number: string
  driver_id?: string
  driver_name?: string
  gps?: { lat: number; lon: number }
  route_name?: string
  current_stop?: string
  next_stop?: string
  remaining_stops?: string[]
  students_onboard?: string[]
  emergency_time?: string
  emergency_type?: string
  status: string
  backup_bus_id?: string | null
  backup_bus_number?: string | null
  backup_driver_name?: string | null
  backup_driver_phone?: string | null
  eta_minutes?: number | null
  recommendations?: EmergencyRecommendation[]
  timeline?: EmergencyTimelineItem[]
}

export interface AttendanceRecord {
  id?: string
  user_id: string
  bus_id: string
  tap_type: 'boarded' | 'alighted' | string
  tap_time: string
  stop_name?: string
  lat?: number
  lon?: number
  date: string
  student_name: string
  college_id?: string
  bus_number?: string
  route_name?: string
}

export interface AlertRecord {
  id: string
  title: string
  message: string
  alert_type: 'info' | 'warning' | 'danger' | 'success' | 'emergency' | string
  target_role?: string
  target_bus?: string | null
  sent_by?: string
  sent_at: string
  is_resolved: number
}
