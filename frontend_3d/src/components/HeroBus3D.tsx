import { Component, Suspense, useMemo, useRef, useState, type ReactNode } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { ContactShadows, Environment, Float, Html, Lightformer, OrbitControls, RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { soundFX } from '../lib/sound'

function createLogoTexture(label = 'KRCE') {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 160
  const ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.clearRect(0, 0, 512, 160)
    ctx.fillStyle = '#111622'
    ctx.font = '800 84px Outfit, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(label, 256, 84)
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.needsUpdate = true
  return tex
}

function createHeadsignTexture(text = 'KRCE TRANSIT') {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 128
  const ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.fillStyle = '#07090e'
    ctx.fillRect(0, 0, 512, 128)
    ctx.fillStyle = '#f8e4bc'
    ctx.shadowColor = '#e5c287'
    ctx.shadowBlur = 18
    ctx.font = '800 68px Outfit, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(text, 256, 66)
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.needsUpdate = true
  return tex
}

interface CoachMeshProps {
  headlightsOn: boolean
  onToggleLights: () => void
  hovered: boolean
  setHovered: (v: boolean) => void
}

function KrceCoachMesh({ headlightsOn, onToggleLights, hovered, setHovered }: CoachMeshProps) {
  const groupRef = useRef<THREE.Group>(null)
  const ringRef = useRef<THREE.Mesh>(null)
  const logoTex = useMemo(() => createLogoTexture('KRCE'), [])
  const signTex = useMemo(() => createHeadsignTexture('KRCE'), [])

  useFrame((state, delta) => {
    if (groupRef.current) {
      const targetRotY = hovered ? -0.58 + Math.sin(state.clock.elapsedTime * 0.9) * 0.08 : -0.62 + Math.sin(state.clock.elapsedTime * 0.45) * 0.14
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetRotY, delta * 2.5)
    }
    if (ringRef.current) {
      ringRef.current.rotation.z += delta * 0.35
    }
  })

  const wheelPositions: [number, number, number][] = [
    [-1.42, 0.36, 0.88],
    [1.38, 0.36, 0.88],
    [-1.42, 0.36, -0.88],
    [1.38, 0.36, -0.88],
  ]

  return (
    <group position={[0, -0.78, 0]}>
      {/* Illuminated Turntable Pedestal */}
      <mesh position={[0, 0.02, 0]} receiveShadow>
        <cylinderGeometry args={[3.25, 3.45, 0.14, 64]} />
        <meshStandardMaterial color="#0d111a" metalness={0.85} roughness={0.28} />
      </mesh>
      <mesh position={[0, 0.095, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.92, 3.06, 72]} />
        <meshBasicMaterial color="#e5c287" transparent opacity={0.85} />
      </mesh>
      <mesh ref={ringRef} position={[0, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.45, 2.51, 72, 1, 0, Math.PI * 1.45]} />
        <meshBasicMaterial color="#f8e4bc" transparent opacity={0.55} />
      </mesh>

      {/* Interactive Coach Assembly */}
      <Float speed={1.2} rotationIntensity={0.04} floatIntensity={0.06}>
        <group
          ref={groupRef}
          position={[0, 0.12, 0]}
          rotation={[0, -0.62, 0]}
          onPointerOver={(e) => {
            e.stopPropagation()
            setHovered(true)
            document.body.style.cursor = 'grab'
          }}
          onPointerOut={() => {
            setHovered(false)
            document.body.style.cursor = 'auto'
          }}
          onClick={(e) => {
            e.stopPropagation()
            soundFX.playClick()
            onToggleLights()
          }}
        >
          {/* Lower Dark Skirt */}
          <RoundedBox args={[4.78, 0.38, 1.78]} radius={0.08} position={[0, 0.45, 0]} castShadow>
            <meshStandardMaterial color="#11151f" metalness={0.7} roughness={0.35} />
          </RoundedBox>

          {/* Main White Coach Body */}
          <RoundedBox args={[4.76, 1.38, 1.76]} radius={0.14} position={[0, 1.24, 0]} castShadow>
            <meshPhysicalMaterial
              color="#f2efe9"
              metalness={0.18}
              roughness={0.18}
              clearcoat={0.95}
              clearcoatRoughness={0.12}
            />
          </RoundedBox>

          {/* Gold Trim Accent Stripe */}
          <mesh position={[0, 0.72, 0]}>
            <boxGeometry args={[4.78, 0.045, 1.78]} />
            <meshStandardMaterial color="#e5c287" metalness={0.9} roughness={0.2} emissive="#7d5c28" emissiveIntensity={0.35} />
          </mesh>

          {/* Panoramic Dark Glass Side Windows */}
          <RoundedBox args={[4.15, 0.62, 1.79]} radius={0.05} position={[0.08, 1.46, 0]}>
            <meshPhysicalMaterial color="#090d16" metalness={0.4} roughness={0.06} clearcoat={1} />
          </RoundedBox>

          {/* Front Panoramic Windshield */}
          <RoundedBox args={[0.16, 0.92, 1.56]} radius={0.06} position={[-2.34, 1.32, 0]} rotation={[0, 0, -0.07]}>
            <meshPhysicalMaterial color="#080c14" metalness={0.5} roughness={0.05} clearcoat={1} />
          </RoundedBox>

          {/* Glowing KRCE LED Destination Sign */}
          <mesh position={[-2.39, 1.72, 0]} rotation={[0, -Math.PI / 2, 0]}>
            <planeGeometry args={[1.05, 0.24]} />
            <meshBasicMaterial map={signTex} />
          </mesh>

          {/* Side KRCE Branding Plates */}
          <mesh position={[0.1, 0.92, 0.89]}>
            <planeGeometry args={[1.1, 0.34]} />
            <meshBasicMaterial map={logoTex} transparent />
          </mesh>
          <mesh position={[0.1, 0.92, -0.89]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[1.1, 0.34]} />
            <meshBasicMaterial map={logoTex} transparent />
          </mesh>

          {/* Roof AC Pods */}
          <RoundedBox args={[1.55, 0.14, 1.02]} radius={0.05} position={[0.15, 1.98, 0]}>
            <meshStandardMaterial color="#e6e2da" metalness={0.25} roughness={0.35} />
          </RoundedBox>

          {/* Front Grille */}
          <RoundedBox args={[0.08, 0.22, 0.92]} radius={0.02} position={[-2.38, 0.54, 0]}>
            <meshStandardMaterial color="#141923" metalness={0.85} roughness={0.25} />
          </RoundedBox>

          {/* LED Headlights */}
          {[-0.64, 0.64].map((zPos, i) => (
            <group key={i} position={[-2.39, 0.56, zPos]}>
              <mesh>
                <boxGeometry args={[0.07, 0.11, 0.28]} />
                <meshStandardMaterial
                  color={headlightsOn ? '#fff7e0' : '#4b5563'}
                  emissive={headlightsOn ? '#ffe7b3' : '#000000'}
                  emissiveIntensity={headlightsOn ? 3.2 : 0}
                />
              </mesh>
            </group>
          ))}

          {/* Side Mirrors */}
          {[-0.95, 0.95].map((zPos, i) => (
            <RoundedBox key={i} args={[0.18, 0.34, 0.08]} radius={0.02} position={[-2.46, 1.44, zPos]}>
              <meshStandardMaterial color="#161b26" metalness={0.6} roughness={0.3} />
            </RoundedBox>
          ))}

          {/* Wheels & Alloy Rims */}
          {wheelPositions.map((pos, idx) => (
            <group key={idx} position={pos} rotation={[Math.PI / 2, 0, 0]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.36, 0.36, 0.24, 28]} />
                <meshStandardMaterial color="#101216" roughness={0.8} metalness={0.15} />
              </mesh>
              <mesh>
                <cylinderGeometry args={[0.21, 0.21, 0.25, 20]} />
                <meshStandardMaterial color="#d9dee7" metalness={0.92} roughness={0.18} />
              </mesh>
            </group>
          ))}
        </group>
      </Float>
    </group>
  )
}

class WebGLFallbackBoundary extends Component<{ children: ReactNode; compact?: boolean }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    if (this.state.failed) {
      return (
        <div className={`relative w-full ${this.props.compact ? 'h-48' : 'h-[235px]'} overflow-hidden rounded-2xl border border-[#e5c287]/25 bg-[#0a0d14]`}>
          <img src={`${import.meta.env.BASE_URL}assets/krce-bus-promo.jpg`} alt="KRCE Coach" className="h-full w-full object-cover" />
        </div>
      )
    }
    return this.props.children
  }
}

export function HeroBus3D({ compact = false }: { compact?: boolean }) {
  const [headlightsOn, setHeadlightsOn] = useState(true)
  const [hovered, setHovered] = useState(false)

  return (
    <WebGLFallbackBoundary compact={compact}>
      <div className={`relative w-full ${compact ? 'h-48' : 'h-[235px]'} select-none`}>
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ position: [4.6, 1.75, 4.9], fov: 33 }}
          gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
        >
          <ambientLight intensity={0.75} />
          <spotLight position={[5, 8, 5]} angle={0.45} penumbra={0.8} intensity={2.6} color="#fff1d6" castShadow />
          <pointLight position={[-4, 2, -3]} intensity={1.4} color="#e5c287" />
          <pointLight position={[0, -1, 3]} intensity={0.8} color="#38bdf8" />
          <Suspense fallback={<Html center><span className="text-xs text-[#e5c287]">Loading 3D Coach…</span></Html>}>
            <Environment resolution={128}>
              <Lightformer intensity={2.2} color="#f8e4bc" position={[4, 5, 3]} scale={[6, 2, 1]} />
              <Lightformer intensity={1.4} color="#38bdf8" position={[-5, 2, -3]} scale={[5, 2, 1]} />
              <Lightformer intensity={1.2} color="#e5c287" position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[8, 8, 1]} />
            </Environment>
            <KrceCoachMesh
              headlightsOn={headlightsOn}
              onToggleLights={() => setHeadlightsOn((v) => !v)}
              hovered={hovered}
              setHovered={setHovered}
            />
            <ContactShadows position={[0, -0.68, 0]} opacity={0.55} scale={9} blur={2.2} far={3} />
          </Suspense>
          <OrbitControls enableZoom={false} enablePan={false} minPolarAngle={Math.PI / 3.2} maxPolarAngle={Math.PI / 2.05} />
        </Canvas>
        <div className="pointer-events-none absolute bottom-1.5 right-3 flex items-center gap-2 text-[10px] tracking-wide text-[#e5c287]/80">
          <span className="rounded-full border border-[#e5c287]/25 bg-[#0a0d14]/75 px-2.5 py-0.5 backdrop-blur-md">
            Drag to orbit · Click bus for LED lights
          </span>
        </div>
      </div>
    </WebGLFallbackBoundary>
  )
}
