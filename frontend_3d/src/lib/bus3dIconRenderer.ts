import * as THREE from 'three'

const iconCache = new Map<string, string>()

let sharedRenderer: THREE.WebGLRenderer | null = null
let sharedScene: THREE.Scene | null = null
let sharedCamera: THREE.PerspectiveCamera | null = null
let busGroup: THREE.Group | null = null
let statusRingMesh: THREE.Mesh | null = null
let bodyMat: THREE.MeshPhysicalMaterial | null = null
let headlightMat: THREE.MeshStandardMaterial | null = null

function ensureRenderer() {
  if (sharedRenderer && sharedScene && sharedCamera && busGroup) return

  const canvas = document.createElement('canvas')
  canvas.width = 160
  canvas.height = 160

  sharedRenderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: true,
  })
  sharedRenderer.setSize(160, 160, false)
  sharedRenderer.setPixelRatio(1)

  sharedScene = new THREE.Scene()
  sharedCamera = new THREE.PerspectiveCamera(34, 1, 0.1, 50)
  sharedCamera.position.set(3.9, 3.3, 3.9)
  sharedCamera.lookAt(0, 0.45, 0)

  sharedScene.add(new THREE.AmbientLight(0xffffff, 1.15))

  const keyLight = new THREE.DirectionalLight(0xfff1d6, 2.2)
  keyLight.position.set(4, 7, 4)
  sharedScene.add(keyLight)

  const rimLight = new THREE.DirectionalLight(0xe5c287, 1.3)
  rimLight.position.set(-4, 3, -3)
  sharedScene.add(rimLight)

  const ringGeo = new THREE.RingGeometry(1.15, 1.48, 48)
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x10b981,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.85,
  })
  statusRingMesh = new THREE.Mesh(ringGeo, ringMat)
  statusRingMesh.rotation.x = -Math.PI / 2
  statusRingMesh.position.y = 0.02
  sharedScene.add(statusRingMesh)

  busGroup = new THREE.Group()

  const skirt = new THREE.Mesh(
    new THREE.BoxGeometry(2.35, 0.24, 0.96),
    new THREE.MeshStandardMaterial({ color: 0x11151f, metalness: 0.65, roughness: 0.35 })
  )
  skirt.position.set(0, 0.28, 0)
  busGroup.add(skirt)

  bodyMat = new THREE.MeshPhysicalMaterial({
    color: 0xf7f4ec,
    metalness: 0.2,
    roughness: 0.2,
    clearcoat: 0.9,
  })
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.32, 0.78, 0.94), bodyMat)
  body.position.set(0, 0.76, 0)
  busGroup.add(body)

  const stripe = new THREE.Mesh(
    new THREE.BoxGeometry(2.34, 0.06, 0.96),
    new THREE.MeshStandardMaterial({ color: 0xe5c287, metalness: 0.85, roughness: 0.2, emissive: 0x70511e })
  )
  stripe.position.set(0, 0.44, 0)
  busGroup.add(stripe)

  const windows = new THREE.Mesh(
    new THREE.BoxGeometry(2.05, 0.36, 0.965),
    new THREE.MeshPhysicalMaterial({ color: 0x090e18, metalness: 0.45, roughness: 0.08, clearcoat: 1 })
  )
  windows.position.set(-0.02, 0.88, 0)
  busGroup.add(windows)

  const windshield = new THREE.Mesh(
    new THREE.BoxGeometry(0.1, 0.56, 0.84),
    new THREE.MeshPhysicalMaterial({ color: 0x090e18, metalness: 0.5, roughness: 0.06, clearcoat: 1 })
  )
  windshield.position.set(1.13, 0.84, 0)
  busGroup.add(windshield)

  const acPod = new THREE.Mesh(
    new THREE.BoxGeometry(0.88, 0.1, 0.54),
    new THREE.MeshStandardMaterial({ color: 0xe2ddd3, metalness: 0.2, roughness: 0.35 })
  )
  acPod.position.set(-0.1, 1.19, 0)
  busGroup.add(acPod)

  headlightMat = new THREE.MeshStandardMaterial({
    color: 0xfff5d6,
    emissive: 0xffe4a3,
    emissiveIntensity: 2.2,
  })
  ;[-0.32, 0.32].forEach((z) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.09, 0.18), headlightMat!)
    hl.position.set(1.16, 0.35, z)
    busGroup!.add(hl)
  })

  const wheelGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.14, 18)
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x0d1016, roughness: 0.8 })
  ;[
    [0.72, 0.2, 0.48],
    [-0.72, 0.2, 0.48],
    [0.72, 0.2, -0.48],
    [-0.72, 0.2, -0.48],
  ].forEach(([wx, wy, wz]) => {
    const w = new THREE.Mesh(wheelGeo, wheelMat)
    w.rotation.x = Math.PI / 2
    w.position.set(wx, wy, wz)
    busGroup!.add(w)
  })

  sharedScene.add(busGroup)
}

export function render3DBusIcon(
  heading = 0,
  status: string = 'offline',
  selected = false
): string {
  const qHeading = Math.round((((heading % 360) + 360) % 360) / 15) * 15
  const key = `${qHeading}_${status}_${selected ? 1 : 0}`
  const cached = iconCache.get(key)
  if (cached) return cached

  try {
    ensureRenderer()
    if (!sharedRenderer || !sharedScene || !sharedCamera || !busGroup || !statusRingMesh || !bodyMat || !headlightMat) {
      return ''
    }

    const ringColor = selected
      ? 0xfbf0d9
      : status === 'moving'
        ? 0x10b981
        : status === 'idle' || status === 'warning'
          ? 0xf59e0b
          : 0x64748b

    ;(statusRingMesh.material as THREE.MeshBasicMaterial).color.setHex(ringColor)
    bodyMat.color.setHex(selected ? 0xfbf0d9 : 0xf2efe6)
    headlightMat.emissiveIntensity = status === 'offline' && !selected ? 0.35 : 2.4

    const yaw = ((90 - qHeading) * Math.PI) / 180
    busGroup.rotation.y = yaw

    sharedRenderer.render(sharedScene, sharedCamera)
    const dataUrl = sharedRenderer.domElement.toDataURL('image/png')
    iconCache.set(key, dataUrl)
    return dataUrl
  } catch {
    return ''
  }
}

