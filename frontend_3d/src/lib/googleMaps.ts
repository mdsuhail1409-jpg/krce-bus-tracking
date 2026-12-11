let mapsLoadPromise: Promise<typeof google> | null = null

const GMAPS_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || 'AIzaSyBgybbeZKCnwUSRKc0JHw7a6CZBnD6ZJkU'

export function loadGoogleMaps(): Promise<typeof google> {
  if (typeof window !== 'undefined' && window.google?.maps) {
    return Promise.resolve(window.google)
  }
  if (mapsLoadPromise) return mapsLoadPromise

  mapsLoadPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>('script[data-krce-gmaps="1"]')
    if (existing) {
      existing.addEventListener('load', () => resolve(window.google!))
      existing.addEventListener('error', () => reject(new Error('Failed to load Google Maps')))
      return
    }
    const script = document.createElement('script')
    script.dataset.krceGmaps = '1'
    script.src = `https://maps.googleapis.com/maps/api/js?key=${GMAPS_KEY}&libraries=geometry&loading=async`
    script.async = true
    script.defer = true
    script.onload = () => {
      const waitReady = () => {
        if (window.google?.maps?.Map) {
          resolve(window.google)
        } else {
          setTimeout(waitReady, 50)
        }
      }
      waitReady()
    }
    script.onerror = () => reject(new Error('Failed to load Google Maps API'))
    document.head.appendChild(script)
  })

  return mapsLoadPromise
}

export const OBSIDIAN_GOLD_MAP_STYLE: google.maps.MapTypeStyle[] = [
  { elementType: 'geometry', stylers: [{ color: '#0b0f18' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#07090e' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#8f96a8' }] },
  { featureType: 'administrative.locality', elementType: 'labels.text.fill', stylers: [{ color: '#e5c287' }] },
  { featureType: 'poi', elementType: 'labels.text.fill', stylers: [{ color: '#9ca3af' }] },
  { featureType: 'poi.park', elementType: 'geometry', stylers: [{ color: '#111824' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#1b2232' }] },
  { featureType: 'road', elementType: 'geometry.stroke', stylers: [{ color: '#283146' }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#332b1e' }] },
  { featureType: 'road.highway', elementType: 'geometry.stroke', stylers: [{ color: '#6b532f' }] },
  { featureType: 'road.highway', elementType: 'labels.text.fill', stylers: [{ color: '#f3d59b' }] },
  { featureType: 'transit', elementType: 'geometry', stylers: [{ color: '#161c29' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#04060b' }] },
  { featureType: 'water', elementType: 'labels.text.fill', stylers: [{ color: '#475569' }] },
]

