import { useState } from 'react'
import { useRouter } from 'next/router'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [passwordFocused, setPasswordFocused] = useState(false)
  const [mouse, setMouse] = useState({ x: 50, y: 50 })
  const router = useRouter()

  const lookX = ((mouse.x - 50) / 50) * 7
  const lookY = ((mouse.y - 50) / 50) * 5.5

  async function handle(e) {
    e.preventDefault()
    setError('')
    setIsSubmitting(true)
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      })
      if (res.ok) {
        router.push('/')
        return
      }
      const data = await res.json().catch(() => ({}))
      setError(data.error || 'Credenciales incorrectas. Intenta nuevamente.')
    } catch (err) {
      setError('No se pudo iniciar sesion. Revisa tu conexion.')
    } finally {
      setIsSubmitting(false)
    }
  }

  function handleMouseMove(e) {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 100
    const y = ((e.clientY - rect.top) / rect.height) * 100
    setMouse({ x, y })
  }

  return (
    <main
      onMouseMove={handleMouseMove}
      className="relative min-h-screen overflow-hidden bg-slate-100 flex items-center justify-center p-4"
      style={{
        backgroundImage: `radial-gradient(circle at ${mouse.x}% ${mouse.y}%, rgba(14, 116, 144, 0.20) 0%, rgba(148, 163, 184, 0.12) 24%, rgba(241, 245, 249, 0.95) 56%)`
      }}
    >
      <div className="blob blob-a" />
      <div className="blob blob-b" />
      <div className="blob blob-c" />

      <section className="relative w-full max-w-5xl rounded-2xl border border-slate-200 bg-white/95 backdrop-blur shadow-2xl overflow-hidden">
        <div className="grid md:grid-cols-2">
          <div className="relative p-7 md:p-10 bg-gradient-to-br from-sky-900 via-cyan-900 to-teal-900 text-white">
            <p className="text-xs tracking-[0.2em] uppercase text-cyan-200 mb-3">Bienvenido</p>
            <h1 className="text-3xl md:text-4xl font-extrabold leading-tight">NoteSystem</h1>
            <p className="mt-4 text-cyan-100 text-sm md:text-base">
              Gestiona notas, habitaciones, productos y lavanderia desde un panel moderno y seguro.
            </p>

            <div
              className={`fox mt-8 ${passwordFocused ? 'cover' : ''}`}
              style={{ '--look-x': `${lookX}px`, '--look-y': `${lookY}px` }}
              aria-hidden="true"
            >
              <div className="fox-glow" />
              <div className="fox-head">
                <div className="fox-ear fox-ear-left"><span className="fox-ear-inner" /></div>
                <div className="fox-ear fox-ear-right"><span className="fox-ear-inner" /></div>

                <div className="fox-brow fox-brow-left" />
                <div className="fox-brow fox-brow-right" />

                <div className="fox-eye fox-eye-left">
                  <span className="fox-pupil"><span className="fox-spark" /></span>
                </div>
                <div className="fox-eye fox-eye-right">
                  <span className="fox-pupil"><span className="fox-spark" /></span>
                </div>

                <div className="fox-muzzle">
                  <div className="fox-nose" />
                  <div className="fox-mouth fox-mouth-left" />
                  <div className="fox-mouth fox-mouth-right" />
                </div>
              </div>

              <div className="fox-paw fox-paw-left" />
              <div className="fox-paw fox-paw-right" />
            </div>
          </div>

          <div className="p-7 md:p-10">
            <h2 className="text-2xl font-bold text-slate-800 mb-2">Iniciar sesion</h2>
            <p className="text-sm text-slate-500 mb-6">Ingresa con tus credenciales para continuar.</p>

            <form onSubmit={handle} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Correo</label>
                <input
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  type="email"
                  autoComplete="email"
                  placeholder="tu@correo.com"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-slate-800 placeholder-slate-400 outline-none transition focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Contrasena</label>
                <input
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  onFocus={() => setPasswordFocused(true)}
                  onBlur={() => setPasswordFocused(false)}
                  type="password"
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-slate-800 placeholder-slate-400 outline-none transition focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
                  required
                />
              </div>

              {error && <p className="text-sm text-red-600 font-medium">{error}</p>}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-lg bg-gradient-to-r from-cyan-600 to-blue-600 text-white py-3 font-semibold shadow-lg shadow-cyan-200/70 hover:from-cyan-500 hover:to-blue-500 transition disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'Ingresando...' : 'Entrar al sistema'}
              </button>

              <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
                <p>Puedes entrar con tu correo de Gmail o cualquier correo empresarial.</p>
                <button
                  type="button"
                  onClick={() => router.push('/signup')}
                  className="mt-2 font-semibold text-cyan-700 hover:text-cyan-600"
                >
                  Crear una cuenta nueva
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      <style jsx>{`
        .blob {
          position: absolute;
          border-radius: 9999px;
          filter: blur(18px);
          opacity: 0.45;
          pointer-events: none;
          animation: float 10s ease-in-out infinite;
        }

        .blob-a {
          width: 240px;
          height: 240px;
          background: #22d3ee;
          top: 7%;
          left: 4%;
        }

        .blob-b {
          width: 220px;
          height: 220px;
          background: #38bdf8;
          right: 7%;
          top: 20%;
          animation-delay: -2.5s;
        }

        .blob-c {
          width: 190px;
          height: 190px;
          background: #0ea5e9;
          bottom: 10%;
          left: 42%;
          animation-delay: -5s;
        }

        .fox {
          position: relative;
          width: 168px;
          height: 156px;
          animation: breathe 4s ease-in-out infinite;
        }

        .fox-glow {
          position: absolute;
          inset: 32px 20px 4px;
          border-radius: 9999px;
          background: radial-gradient(circle at 50% 40%, rgba(255, 214, 170, 0.32) 0%, rgba(251, 146, 60, 0.08) 56%, transparent 78%);
          filter: blur(8px);
        }

        .fox-head {
          position: absolute;
          inset: 14px 16px 10px;
          border-radius: 44% 44% 46% 46%;
          background: radial-gradient(circle at 52% 25%, #ffbb6e 0%, #fb923c 34%, #b45309 100%);
          box-shadow: inset 0 -8px 14px rgba(120, 53, 15, 0.35), 0 12px 20px rgba(15, 23, 42, 0.28);
        }

        .fox-ear {
          position: absolute;
          top: -22px;
          width: 42px;
          height: 56px;
          border-radius: 80% 20% 72% 28%;
          background: linear-gradient(160deg, #c2410c 0%, #9a3412 100%);
          box-shadow: inset -6px -6px 8px rgba(124, 45, 18, 0.55);
          overflow: hidden;
        }

        .fox-ear-left {
          left: 12px;
          transform: rotate(-16deg);
        }

        .fox-ear-right {
          right: 12px;
          transform: scaleX(-1) rotate(-16deg);
        }

        .fox-ear-inner {
          position: relative;
          display: block;
          width: 24px;
          height: 34px;
          margin: 9px 0 0 7px;
          border-radius: 70% 30% 70% 30%;
          background: linear-gradient(180deg, #ffd4b0 0%, #fdba74 100%);
          opacity: 0.92;
        }

        .fox-brow {
          position: absolute;
          top: 48px;
          width: 28px;
          height: 6px;
          border-radius: 9999px;
          background: rgba(124, 45, 18, 0.65);
        }

        .fox-brow-left {
          left: 40px;
          transform: rotate(8deg);
        }

        .fox-brow-right {
          right: 40px;
          transform: rotate(-8deg);
        }

        .fox-eye {
          position: absolute;
          top: 58px;
          width: 22px;
          height: 18px;
          border-radius: 9999px;
          background: #fff7ed;
          box-shadow: inset 0 -2px 1px rgba(251, 146, 60, 0.35);
          overflow: hidden;
          animation: blink 6s infinite;
        }

        .fox-eye-left {
          left: 44px;
        }

        .fox-eye-right {
          right: 44px;
        }

        .fox-pupil {
          position: absolute;
          top: 50%;
          left: 50%;
          width: 11px;
          height: 11px;
          border-radius: 9999px;
          background: #1f2937;
          transform: translate(calc(-50% + var(--look-x, 0px)), calc(-50% + var(--look-y, 0px)));
          transition: transform 60ms ease-out;
          will-change: transform;
        }

        .fox-spark {
          position: absolute;
          top: 2px;
          left: 2px;
          width: 3px;
          height: 3px;
          border-radius: 9999px;
          background: #ffffff;
          opacity: 0.95;
        }

        .fox-muzzle {
          position: absolute;
          left: 50%;
          bottom: 20px;
          transform: translateX(-50%);
          width: 70px;
          height: 44px;
          border-radius: 42% 42% 48% 48%;
          background: linear-gradient(180deg, #fff7ed 0%, #ffedd5 100%);
          box-shadow: inset 0 -3px 6px rgba(251, 146, 60, 0.2);
        }

        .fox-nose {
          position: absolute;
          top: 10px;
          left: 50%;
          transform: translateX(-50%);
          width: 16px;
          height: 10px;
          border-radius: 9999px;
          background: #0c0c0c;
        }

        .fox-mouth {
          position: absolute;
          bottom: 10px;
          width: 16px;
          height: 8px;
          border: 2px solid #9a3412;
          border-top: 0;
          border-left: 0;
          border-right: 0;
          border-radius: 0 0 9999px 9999px;
        }

        .fox-mouth-left {
          left: 17px;
          transform: rotate(6deg);
        }

        .fox-mouth-right {
          right: 17px;
          transform: rotate(-6deg);
        }

        .fox-paw {
          position: absolute;
          top: 84px;
          width: 34px;
          height: 72px;
          border-radius: 9999px;
          background: linear-gradient(180deg, #fdba74 0%, #ea580c 100%);
          border: 2px solid rgba(124, 45, 18, 0.35);
          box-shadow: inset 0 -8px 8px rgba(124, 45, 18, 0.35);
          transition: transform 260ms ease;
          transform-origin: top center;
        }

        .fox-paw-left {
          left: 28px;
          transform: rotate(14deg) translateY(20px);
        }

        .fox-paw-right {
          right: 28px;
          transform: rotate(-14deg) translateY(20px);
        }

        .fox.cover .fox-paw-left {
          transform: rotate(-8deg) translate(18px, -26px);
        }

        .fox.cover .fox-paw-right {
          transform: rotate(8deg) translate(-18px, -26px);
        }

        .fox.cover .fox-eye {
          filter: brightness(0.92);
        }

        @keyframes float {
          0%,
          100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-14px);
          }
        }

        @keyframes blink {
          0%,
          46%,
          52%,
          100% {
            transform: scaleY(1);
          }
          48%,
          50% {
            transform: scaleY(0.08);
          }
        }

        @keyframes breathe {
          0%,
          100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-3px);
          }
        }
      `}</style>
    </main>
  )
}

export async function getServerSideProps(context) {
  const { req } = context
  const cookies = req.headers.cookie || ''
  const parsed = require('cookie').parse(cookies || '')
  const token = parsed.token
  const { verifyToken } = require('../lib/auth')
  const payload = verifyToken(token)
  if (payload) {
    return {
      redirect: {
        destination: '/',
        permanent: false,
      }
    }
  }
  return { props: {} }
}
