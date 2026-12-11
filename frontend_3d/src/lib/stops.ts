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
  'Armory Gate': [10.7900237, 78.7332995],
  'Panjayat Office': [10.7863, 78.7348],
  'Allathur': [10.780318, 78.741374],
  'Kalkandar Kottai': [10.780318, 78.741374],
  'BVM Trichy': [10.8025608, 78.7281745],
  'Kadai Veethi': [10.7878895, 78.7345896],
  'Mandabam': [10.7848578, 78.7379441],
  'Aathupalam': [10.7805393, 78.7413398],
}

/** Project real Trichy lat/lon coordinates around KRCE Campus into 3D diorama space. */
export function latLonToScene(lat: number, lon: number): [number, number, number] {
  const scaleX = 115
  const scaleZ = 115
  const x = (lon - COLLEGE_LON) * scaleX
  const z = -(lat - COLLEGE_LAT) * scaleZ
  // Clamp neatly so outliers still sit inside the diorama perimeter
  const clampedX = Math.max(-14, Math.min(14, x))
  const clampedZ = Math.max(-10, Math.min(14, z))
  return [clampedX, 0, clampedZ]
}
