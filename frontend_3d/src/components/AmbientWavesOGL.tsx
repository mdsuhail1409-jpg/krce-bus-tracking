import { useEffect, useRef } from 'react'
import { Renderer, Program, Mesh, Triangle } from 'ogl'

/**
 * Subtle OGL WebGL golden atmospheric wave shader for the background & hero depth.
 */
export function AmbientWavesOGL({ className = '' }: { className?: string }) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    let renderer: Renderer | null = null
    let rafId = 0

    try {
      renderer = new Renderer({ alpha: true, dpr: Math.min(window.devicePixelRatio, 1.5) })
      const gl = renderer.gl
      gl.clearColor(0, 0, 0, 0)
      container.appendChild(gl.canvas)
      gl.canvas.style.width = '100%'
      gl.canvas.style.height = '100%'
      gl.canvas.style.display = 'block'

      const geometry = new Triangle(gl)
      const program = new Program(gl, {
        vertex: /* glsl */ `
          attribute vec2 uv;
          attribute vec2 position;
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = vec4(position, 0.0, 1.0);
          }
        `,
        fragment: /* glsl */ `
          precision highp float;
          varying vec2 vUv;
          uniform float uTime;
          void main() {
            float wave1 = sin(vUv.x * 5.0 + uTime * 0.45) * 0.06 + 0.25;
            float wave2 = cos(vUv.x * 3.4 - uTime * 0.32) * 0.08 + 0.22;
            float line1 = smoothstep(0.018, 0.0, abs(vUv.y - wave1));
            float line2 = smoothstep(0.025, 0.0, abs(vUv.y - wave2));
            vec3 gold = vec3(0.898, 0.761, 0.529);
            float alpha = (line1 * 0.16 + line2 * 0.10) * (1.0 - vUv.y);
            gl_FragColor = vec4(gold, alpha);
          }
        `,
        uniforms: {
          uTime: { value: 0 },
        },
        transparent: true,
      })

      const mesh = new Mesh(gl, { geometry, program })

      const resize = () => {
        if (!container || !renderer) return
        renderer.setSize(container.clientWidth || 1, container.clientHeight || 1)
      }
      resize()
      window.addEventListener('resize', resize)

      const update = (t: number) => {
        program.uniforms.uTime.value = t * 0.001
        renderer?.render({ scene: mesh })
        rafId = requestAnimationFrame(update)
      }
      rafId = requestAnimationFrame(update)

      return () => {
        cancelAnimationFrame(rafId)
        window.removeEventListener('resize', resize)
        if (gl.canvas.parentElement === container) {
          container.removeChild(gl.canvas)
        }
        gl.getExtension('WEBGL_lose_context')?.loseContext()
      }
    } catch {
      return undefined
    }
  }, [])

  return <div ref={containerRef} className={`pointer-events-none ${className}`} aria-hidden="true" />
}
