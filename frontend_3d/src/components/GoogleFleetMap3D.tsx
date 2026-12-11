import { useEffect, useRef, useState } from 'react'
import { Crosshair, Minus, Plus } from 'lucide-react'
import type { BusRecord } from '../types/admin'
import { COLLEGE_LAT, COLLEGE_LON, STOP_COORDS } from '../lib/stops'
import { loadGoogleMaps, OBSIDIAN_GOLD_MAP_STYLE } from '../lib/googleMaps'
import { render3DBusIcon } from '../lib/bus3dIconRenderer'
import { soundFX } from '../lib/sound'

interface BusOverlayHandle {
  overlay: google.maps.OverlayView
  setPosition: (latLng: google.maps.LatLng) => void
  updateVisual: (bus: BusRecord, selected: boolean) => void
  destroy: () => void
}

function getBusLatLng(bus: BusRecord, index: number): { lat: number; lng: number } {
  if (bus.live?.lat && bus.live?.lon) {
    return { lat: bus.live.lat, lng: bus.live.lon }
  }
  const lastStop = bus.stops?.[bus.stops.length - 1]
  if (lastStop && STOP_COORDS[lastStop]) {
    return { lat: STOP_COORDS[lastStop][0], lng: STOP_COORDS[lastStop][1] }
  }
  const angle = (index / 7) * Math.PI * 2
  return {
    lat: COLLEGE_LAT + Math.sin(angle) * 0.012,
    lng: COLLEGE_LON + Math.cos(angle) * 0.015,
  }
}

export function GoogleFleetMap3D({
  buses,
  selectedBusId,
  onSelectBus,
  heightClass = 'h-[310px]',
}: {
  buses: BusRecord[]
  selectedBusId: string | null
  onSelectBus: (bus: BusRecord) => void
  heightClass?: string
}) {
  const mapDivRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<google.maps.Map | null>(null)
  const busOverlaysRef = useRef<Map<string, BusOverlayHandle>>(new Map())
  const routePolylineRef = useRef<google.maps.Polyline | null>(null)
  const stopMarkersRef = useRef<google.maps.Marker[]>([])
  const [mapReady, setMapReady] = useState(false)
  const [mapError, setMapError] = useState('')

  const selectedBus = buses.find((b) => b.id === selectedBusId) || buses[0]

  useEffect(() => {
    let cancelled = false
    loadGoogleMaps()
      .then((g) => {
        if (cancelled || !mapDivRef.current || mapRef.current) return
        const map = new g.maps.Map(mapDivRef.current, {
          center: { lat: 10.855, lng: 78.718 },
          zoom: 12,
          minZoom: 7,
          tilt: 45,
          styles: OBSIDIAN_GOLD_MAP_STYLE,
          disableDefaultUI: true,
          gestureHandling: 'greedy',
        })
        mapRef.current = map

        new g.maps.Marker({
          position: { lat: COLLEGE_LAT, lng: COLLEGE_LON },
          map,
          title: 'KRCE Campus — K. Ramakrishnan College',
          icon: {
            path: g.maps.SymbolPath.CIRCLE,
            scale: 10,
            fillColor: '#e5c287',
            fillOpacity: 1,
            strokeColor: '#fbf0d9',
            strokeWeight: 3,
          },
          label: {
            text: 'KRCE',
            color: '#fbf0d9',
            fontSize: '10px',
            fontWeight: 'bold',
          },
        })

        setMapReady(true)
      })
      .catch((err) => {
        if (!cancelled) setMapError(err instanceof Error ? err.message : 'Map failed to load')
      })

    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    const map = mapRef.current
    if (!mapReady || !map || !window.google?.maps) return

    const g = window.google
    const activeIds = new Set(buses.map((b) => b.id))

    busOverlaysRef.current.forEach((handle, id) => {
      if (!activeIds.has(id)) {
        handle.destroy()
        busOverlaysRef.current.delete(id)
      }
    })

    buses.forEach((bus, idx) => {
      const coords = getBusLatLng(bus, idx)
      const pos = new g.maps.LatLng(coords.lat, coords.lng)
      const isSelected = bus.id === selectedBus?.id
      const existing = busOverlaysRef.current.get(bus.id)

      if (existing) {
        existing.setPosition(pos)
        existing.updateVisual(bus, isSelected)
        return
      }

      let divEl: HTMLDivElement | null = null
      let imgEl: HTMLImageElement | null = null
      let badgeEl: HTMLSpanElement | null = null
      let currentPos = pos

      class Bus3DOverlay extends g.maps.OverlayView {
        onAdd() {
          divEl = document.createElement('div')
          divEl.style.position = 'absolute'
          divEl.style.cursor = 'pointer'
          divEl.style.transform = 'translate(-50%, -62%)'
          divEl.style.userSelect = 'none'
          divEl.style.transition = 'transform 0.2s ease'

          imgEl = document.createElement('img')
          imgEl.style.width = '68px'
          imgEl.style.height = '68px'
          imgEl.style.display = 'block'
          imgEl.style.filter = 'drop-shadow(0 6px 12px rgba(0,0,0,0.75))'

          badgeEl = document.createElement('span')
          badgeEl.style.display = 'block'
          badgeEl.style.margin = '-10px auto 0'
          badgeEl.style.width = 'fit-content'
          badgeEl.style.padding = '1px 7px'
          badgeEl.style.borderRadius = '999px'
          badgeEl.style.fontFamily = 'Outfit, sans-serif'
          badgeEl.style.fontSize = '10px'
          badgeEl.style.fontWeight = '700'
          badgeEl.style.letterSpacing = '0.03em'
          badgeEl.style.boxShadow = '0 4px 10px rgba(0,0,0,0.6)'

          divEl.appendChild(imgEl)
          divEl.appendChild(badgeEl)
          divEl.addEventListener('click', (e) => {
            e.stopPropagation()
            soundFX.playClick()
            onSelectBus(bus)
          })

          const panes = this.getPanes()
          panes?.overlayMouseTarget.appendChild(divEl)
          updateVisual(bus, isSelected)
        }

        draw() {
          if (!divEl) return
          const proj = this.getProjection()
          const px = proj?.fromLatLngToDivPixel(currentPos)
          if (px) {
            divEl.style.left = `${px.x}px`
            divEl.style.top = `${px.y}px`
          }
        }

        onRemove() {
          if (divEl?.parentNode) {
            divEl.parentNode.removeChild(divEl)
          }
          divEl = null
        }
      }

      const updateVisual = (b: BusRecord, sel: boolean) => {
        if (!imgEl || !badgeEl || !divEl) return
        const st = b.live?.status || 'offline'
        const hdg = b.live?.heading ?? (idx * 45 + 35)
        const sprite = render3DBusIcon(hdg, st, sel)
        if (sprite) imgEl.src = sprite
        divEl.style.zIndex = sel ? '40' : '15'
        divEl.style.transform = sel ? 'translate(-50%, -62%) scale(1.16)' : 'translate(-50%, -62%) scale(1)'

        badgeEl.textContent = b.number
        badgeEl.style.background = sel ? '#e5c287' : '#0b0f18'
        badgeEl.style.color = sel ? '#120e07' : '#fbf0d9'
        badgeEl.style.border = sel ? '1px solid #fbf0d9' : '1px solid rgba(229,194,135,0.45)'
      }

      const overlay = new Bus3DOverlay()
      overlay.setMap(map)

      busOverlaysRef.current.set(bus.id, {
        overlay,
        setPosition: (p) => {
          currentPos = p
          overlay.draw()
        },
        updateVisual,
        destroy: () => overlay.setMap(null),
      })
    })
  }, [buses, selectedBus?.id, mapReady, onSelectBus])

  useEffect(() => {
    const map = mapRef.current
    if (!mapReady || !map || !window.google?.maps) return

    if (routePolylineRef.current) {
      routePolylineRef.current.setMap(null)
      routePolylineRef.current = null
    }
    stopMarkersRef.current.forEach((m) => m.setMap(null))
    stopMarkersRef.current = []

    if (!selectedBus?.stops?.length) return

    const g = window.google
    const path: google.maps.LatLngLiteral[] = []
    selectedBus.stops.forEach((stop) => {
      const c = STOP_COORDS[stop]
      if (c) {
        const pt = { lat: c[0], lng: c[1] }
        path.push(pt)
        const mk = new g.maps.Marker({
          position: pt,
          map,
          title: stop,
          icon: {
            path: g.maps.SymbolPath.CIRCLE,
            scale: 4.5,
            fillColor: '#f3d59b',
            fillOpacity: 0.95,
            strokeColor: '#07090e',
            strokeWeight: 1.5,
          },
        })
        stopMarkersRef.current.push(mk)
      }
    })

    if (path.length >= 2) {
      routePolylineRef.current = new g.maps.Polyline({
        path,
        geodesic: true,
        strokeColor: '#e5c287',
        strokeOpacity: 0.85,
        strokeWeight: 3.5,
        map,
      })
    }
  }, [selectedBus?.id, mapReady])

  const adjustZoom = (delta: number) => {
    soundFX.playClick()
    const map = mapRef.current
    if (!map) return
    map.setZoom((map.getZoom() || 12) + delta)
  }

  const recenterMap = () => {
    soundFX.playClick()
    const map = mapRef.current
    if (!map) return
    map.panTo({ lat: 10.855, lng: 78.718 })
    map.setZoom(12)
  }

  return (
    <div className={`relative w-full ${heightClass} overflow-hidden rounded-2xl border border-[#e5c287]/15 bg-[#080b12]`}>
      <div ref={mapDivRef} className="h-full w-full" />

      {mapError && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#080b12]/90 text-xs text-red-300">
          {mapError}
        </div>
      )}

      {selectedBus && (
        <div className="pointer-events-none absolute left-1/2 top-4 z-10 -translate-x-1/2 rounded-xl border border-[#e5c287]/35 bg-[#0a0d16]/90 px-4 py-2 shadow-2xl backdrop-blur-md">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#fbf0d9]">
            <span>{selectedBus.number}</span>
            <span className="text-[#e5c287]/60">—</span>
            <span>{selectedBus.route_name}</span>
          </div>
          <div className="mt-0.5 flex items-center gap-2 text-[11px] text-[#a1a8b8]">
            <span
              className={`h-2 w-2 rounded-full ${
                selectedBus.live?.status === 'moving'
                  ? 'bg-emerald-400'
                  : selectedBus.live?.status === 'idle' || selectedBus.live?.status === 'warning'
                    ? 'bg-amber-400'
                    : 'bg-slate-400'
              }`}
            />
            <span>
              {selectedBus.live?.status === 'moving'
                ? `On Time · ${Math.round(selectedBus.live.speed)} km/h`
                : selectedBus.live?.status === 'idle'
                  ? 'Idle at Stop'
                  : 'ESP32 Offline · 3D Bus Standby'}
            </span>
          </div>
        </div>
      )}

      <div className="absolute bottom-3 left-3 z-10 flex flex-col overflow-hidden rounded-xl border border-[#e5c287]/25 bg-[#0a0d16]/85 backdrop-blur-md">
        <button
          type="button"
          onClick={() => adjustZoom(1)}
          title="Zoom In"
          className="flex h-8 w-8 items-center justify-center text-[#f3d59b] transition hover:bg-[#e5c287]/15"
        >
          <Plus className="h-4 w-4" />
        </button>
        <div className="h-px bg-[#e5c287]/15" />
        <button
          type="button"
          onClick={() => adjustZoom(-1)}
          title="Zoom Out"
          className="flex h-8 w-8 items-center justify-center text-[#f3d59b] transition hover:bg-[#e5c287]/15"
        >
          <Minus className="h-4 w-4" />
        </button>
        <div className="h-px bg-[#e5c287]/15" />
        <button
          type="button"
          onClick={recenterMap}
          title="Recenter Trichy Fleet"
          className="flex h-8 w-8 items-center justify-center text-[#f3d59b] transition hover:bg-[#e5c287]/15"
        >
          <Crosshair className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}

