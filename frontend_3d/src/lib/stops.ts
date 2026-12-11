export const COLLEGE_LAT = 10.927669
export const COLLEGE_LON = 78.7410

export const STOP_COORDS: Record<string, [number, number]> = {
  'KRCE Campus': [10.927669, 78.7410],
  'Samayapuram': [10.9310, 78.8130],
  'Woraiyur Bus Stand': [10.7905, 78.7047],
  'Woraiyur Town': [10.7920, 78.7020],
  'Gandhi Market': [10.8190, 78.6990],
  'Panjappur': [10.7516, 78.6830],
  'Srirangam': [10.8631, 78.6933],
  'Cauvery Bridge': [10.8416, 78.7010],
  'K.K. Nagar': [10.8176, 78.6960],
  'Thuvakudi': [10.8730, 78.7680],
  'Ariyamangalam': [10.8280, 78.7380],
  'Cantonment': [10.8116, 78.6860],
  'Collector Office': [10.8080, 78.6820],
  'Palakarai': [10.8120, 78.6930],
  'Chatram Bus Stand': [10.8096, 78.6964],
  'Chathiram Bus Stand': [10.8096, 78.6964],
  'Central': [10.8050, 78.6840],
  'Junction': [10.8020, 78.6810],
  'Thillai Nagar': [10.8240, 78.6890],
  'Mannarpuram': [10.8182, 78.7030],
  'Rockfort': [10.8300, 78.6970],
  'Chinthamani': [10.8350, 78.7020],
  'TVS Tollgate': [10.7893, 78.6964],
  'SIT': [10.8073, 78.7270],
  'Ambigapuram': [10.7994, 78.7297],
  'Manjathidal': [10.7928, 78.7323],
  'Armory Gate': [10.790023733981762, 78.73329950112438],
  'Panjayat Office': [10.7863, 78.7348],
  'Allathur': [10.780318, 78.741374],
  'Kalkandar Kottai': [10.780318, 78.741374],
  'BVM Trichy': [10.802560828249527, 78.72817457412987],
  'Kadai Veethi': [10.787889548786595, 78.73458964366377],
  'Mandabam': [10.784857884299807, 78.73794418059305],
  'Aathupalam': [10.78053936291256, 78.74133985720921],
}

export const DEFAULT_BUS_STOPS: Record<string, string[]> = {
  B01: ['KRCE Campus', 'Samayapuram', 'Woraiyur Bus Stand', 'Woraiyur Town', 'Gandhi Market'],
  'TN-01': ['KRCE Campus', 'Samayapuram', 'Woraiyur Bus Stand', 'Woraiyur Town', 'Gandhi Market'],
  B02: ['KRCE Campus', 'Panjappur', 'Srirangam', 'Cauvery Bridge', 'K.K. Nagar'],
  'TN-02': ['KRCE Campus', 'Panjappur', 'Srirangam', 'Cauvery Bridge', 'K.K. Nagar'],
  B03: ['KRCE Campus', 'Thuvakudi', 'Ariyamangalam', 'Cantonment', 'Collector Office'],
  'TN-03': ['KRCE Campus', 'Thuvakudi', 'Ariyamangalam', 'Cantonment', 'Collector Office'],
  B04: ['KRCE Campus', 'Palakarai', 'Chatram Bus Stand', 'Central', 'Junction'],
  'TN-04': ['KRCE Campus', 'Palakarai', 'Chatram Bus Stand', 'Central', 'Junction'],
  B05: ['KRCE Campus', 'Thillai Nagar', 'Mannarpuram', 'Rockfort', 'Chinthamani'],
  'TN-05': ['KRCE Campus', 'Thillai Nagar', 'Mannarpuram', 'Rockfort', 'Chinthamani'],
  B06: ['KRCE Campus', 'TVS Tollgate', 'SIT', 'Ambigapuram', 'Manjathidal', 'Armory Gate', 'Panjayat Office', 'Kalkandar Kottai'],
  'TN-06': ['KRCE Campus', 'TVS Tollgate', 'SIT', 'Ambigapuram', 'Manjathidal', 'Armory Gate', 'Panjayat Office', 'Kalkandar Kottai'],
  B07: ['KRCE Campus', 'BVM Trichy', 'Armory Gate', 'Kadai Veethi', 'Mandabam', 'Aathupalam'],
  'TN-07': ['KRCE Campus', 'BVM Trichy', 'Armory Gate', 'Kadai Veethi', 'Mandabam', 'Aathupalam'],
}

export function getStopCoords(name?: string | null): [number, number] | null {
  if (!name) return null
  const trimmed = name.trim()
  if (STOP_COORDS[trimmed]) return STOP_COORDS[trimmed]
  const lower = trimmed.toLowerCase()
  for (const [k, v] of Object.entries(STOP_COORDS)) {
    if (k.toLowerCase() === lower) return v
  }
  for (const [k, v] of Object.entries(STOP_COORDS)) {
    if (lower.includes(k.toLowerCase()) || k.toLowerCase().includes(lower)) return v
  }
  return null
}

export function getDistanceMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371e3
  const phi1 = (lat1 * Math.PI) / 180
  const phi2 = (lat2 * Math.PI) / 180
  const dPhi = ((lat2 - lat1) * Math.PI) / 180
  const dLambda = ((lon2 - lon1) * Math.PI) / 180
  const a =
    Math.sin(dPhi / 2) * Math.sin(dPhi / 2) +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(dLambda / 2) * Math.sin(dLambda / 2)
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}
