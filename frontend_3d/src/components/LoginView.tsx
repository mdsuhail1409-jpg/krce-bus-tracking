import { useState } from 'react'
import { motion } from 'motion/react'
import { AlertCircle, ArrowRight, Lock, Mail, ShieldCheck } from 'lucide-react'
import { HeroBus3D } from './HeroBus3D'
import { KrceCrestLogo } from './KrceCrestLogo'
import { AmbientWavesOGL } from './AmbientWavesOGL'
import { adminApi } from '../lib/api'
import { soundFX } from '../lib/sound'
import type { AuthSession } from '../types/admin'

export function LoginView({ onSuccess }: { onSuccess: (session: AuthSession) => void }) {
  const [email, setEmail] = useState('admin@krce.ac.in')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const data = await adminApi.login(email, password)
      if (data.role !== 'admin' && data.role !== 'committee') {
        throw new Error('Admin or Transport Committee privileges required.')
      }
      soundFX.playChime()
      onSuccess(data)
    } catch (err) {
      soundFX.playAlert()
      setError(err instanceof Error ? err.message : 'Invalid credentials')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#07090e] px-6 py-10">
      {/* Night Campus Background */}
      <img
        src={`${import.meta.env.BASE_URL}assets/krce-campus-hero.jpg`}
        alt="KRCE Campus"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#07090e] via-[#07090e]/85 to-[#07090e]/60" />
      <AmbientWavesOGL className="absolute inset-0" />

      <div className="relative z-10 grid w-full max-w-5xl items-center gap-8 lg:grid-cols-2">
        {/* Left Interactive 3D Coach Showcase */}
        <motion.div
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="hidden flex-col justify-between rounded-3xl border border-[#e5c287]/20 bg-[#0c1018]/75 p-7 backdrop-blur-2xl lg:flex"
        >
          <div>
            <div className="flex items-center gap-3">
              <KrceCrestLogo className="h-12 w-12" />
              <div>
                <div className="font-display text-lg font-extrabold tracking-widest text-[#f3d59b]">
                  KRCE TRANSIT 3D
                </div>
                <div className="text-xs text-[#a1a8b8]">K. Ramakrishnan College of Engineering</div>
              </div>
            </div>
            <h2 className="font-display mt-6 text-3xl font-bold leading-tight text-[#fbf0d9]">
              Interactive 3D Fleet Command Center
            </h2>
            <p className="mt-2 text-sm text-[#a1a8b8]">
              Real-time GPS telemetry, RFID boarding analytics, and automated breakdown dispatch in a spatial obsidian-gold interface.
            </p>
          </div>

          <div className="mt-4">
            <HeroBus3D />
          </div>
        </motion.div>

        {/* Right Sign In Glass Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="glass-panel mx-auto w-full max-w-md rounded-3xl p-8"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#e5c287]/35 bg-[#e5c287]/10">
              <ShieldCheck className="h-6 w-6 text-[#f3d59b]" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold text-[#fbf0d9]">TransitAdmin</h1>
              <p className="text-xs text-[#a1a8b8]">Localhost 3D Command Portal</p>
            </div>
          </div>

          {error && (
            <div className="mt-5 flex items-center gap-2 rounded-xl border border-red-500/35 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-300">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-email" className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#e5c287]">
                Admin Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a1a8b8]" />
                <input
                  id="admin-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-[#e5c287]/20 bg-[#0b0f18]/90 py-3 pl-10 pr-4 text-sm text-[#f6f3eb] focus:border-[#e5c287] focus:outline-none"
                  placeholder="admin@krce.ac.in"
                />
              </div>
            </div>

            <div>
              <label htmlFor="admin-password" className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#e5c287]">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a1a8b8]" />
                <input
                  id="admin-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-[#e5c287]/20 bg-[#0b0f18]/90 py-3 pl-10 pr-4 text-sm text-[#f6f3eb] focus:border-[#e5c287] focus:outline-none"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="gold-pill-active mt-2 flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold transition hover:brightness-105 disabled:opacity-60"
            >
              <span>{loading ? 'Authenticating...' : 'Enter 3D Portal'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        </motion.div>
      </div>
    </div>
  )
}
