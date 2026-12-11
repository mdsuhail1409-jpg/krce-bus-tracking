declare namespace google.maps {
  interface LatLngLiteral {
    lat: number
    lng: number
  }
  interface MapTypeStyle {
    featureType?: string
    elementType?: string
    stylers: Record<string, unknown>[]
  }
  class LatLng {
    constructor(lat: number, lng: number)
  }
  class LatLngBounds {
    extend(point: LatLng | LatLngLiteral): LatLngBounds
  }
  class Map {
    constructor(el: HTMLElement, opts: Record<string, unknown>)
    getZoom(): number | undefined
    setZoom(zoom: number): void
    setCenter(latLng: LatLngLiteral): void
    panTo(latLng: LatLngLiteral): void
    fitBounds(bounds: LatLngBounds, padding?: number): void
  }
  class Marker {
    constructor(opts: Record<string, unknown>)
    setMap(map: Map | null): void
  }
  class Polyline {
    constructor(opts: Record<string, unknown>)
    setMap(map: Map | null): void
  }
  class OverlayView {
    setMap(map: Map | null): void
    getPanes(): { overlayMouseTarget: HTMLElement } | null
    getProjection(): { fromLatLngToDivPixel(pos: LatLng): { x: number; y: number } | null } | null
    draw(): void
  }
  enum SymbolPath {
    CIRCLE = 0,
  }
}

interface Window {
  google?: typeof google
}
