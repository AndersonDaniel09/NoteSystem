import { useState } from 'react'
import { useRouter } from 'next/router'

const { validatePassword } = require('../lib/passwordPolicy')

export default function Signup() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [hotelName, setHotelName] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [passwordFocused, setPasswordFocused] = useState(false)
  const [mouse, setMouse] = useState({ x: 50, y: 50 })
  const router = useRouter()

  const lookX = ((mouse.x - 50) / 50) * 4
  const lookY = ((mouse.y - 50) / 50) * 4

  async function handle(e) {
    e.preventDefault()
    setError('')

    if (!hotelName.trim()) {
      setError('Ingresa el nombre del hotel o proyecto.')
      return
    }

    const passwordError = validatePassword(password, email)
    if (passwordError) {
      setError(passwordError)
      return
    }

    if (password !== confirmPassword) {
      setError('Las contrasenas no coinciden.')
      return
    }

    setIsSubmitting(true)
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, hotelName })
      })
      if (res.ok) {
        router.push('/')
        return
      }
      const data = await res.json().catch(() => ({}))
      setError(data.error || 'No se pudo crear la cuenta.')
    } catch (err) {
      setError('No se pudo crear la cuenta. Revisa tu conexion.')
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
            <p className="text-xs tracking-[0.2em] uppercase text-cyan-200 mb-3">Registro</p>
            <h1 className="text-3xl md:text-4xl font-extrabold leading-tight">Crea tu cuenta en NoteSystem</h1>
            <p className="mt-4 text-cyan-100 text-sm md:text-base">
              Cada usuario puede registrar su propio hotel o proyecto y administrar sus datos por separado.
            </p>

            <div
              className={`owl mt-8 ${passwordFocused ? 'cover' : ''}`}
              style={{ '--look-x': `${lookX}px`, '--look-y': `${lookY}px` }}
              aria-hidden="true"
            >
              <div className="owl-ear owl-ear-left" />
              <div className="owl-ear owl-ear-right" />
              <div className="owl-face">
                <div className="owl-eye"><span className="owl-pupil" /></div>
                <div className="owl-eye"><span className="owl-pupil" /></div>
                <div className="owl-beak" />
              </div>
              <div className="owl-paw owl-paw-left" />
              <div className="owl-paw owl-paw-right" />
            </div>
          </div>

          <div className="p-7 md:p-10">
            <h2 className="text-2xl font-bold text-slate-800 mb-2">Crear cuenta</h2>
            <p className="text-sm text-slate-500 mb-6">Usa tu correo de Gmail o cualquier correo valido.</p>

            <form onSubmit={handle} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Nombre del hotel o proyecto</label>
                <input
                  value={hotelName}
                  onChange={e => setHotelName(e.target.value)}
                  placeholder="Ej: Hotel Mirador Azul"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-slate-800 placeholder-slate-400 outline-none transition focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Correo</label>
                <input
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  type="email"
                  autoComplete="email"
                  placeholder="tu@gmail.com"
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
                  autoComplete="new-password"
                  placeholder="Minimo 10 caracteres"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-slate-800 placeholder-slate-400 outline-none transition focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
                  required
                />
                <p className="mt-2 text-xs text-slate-500">Usa mayuscula, minuscula, numero y simbolo para evitar alertas de seguridad del navegador.</p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Confirmar contrasena</label>
                <input
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  onFocus={() => setPasswordFocused(true)}
                  onBlur={() => setPasswordFocused(false)}
                  type="password"
                  autoComplete="new-password"
                  placeholder="Repite tu contrasena"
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
                {isSubmitting ? 'Creando cuenta...' : 'Crear cuenta'}
              </button>

              <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
                <p>Ya tienes una cuenta creada?</p>
                <button
                  type="button"
                  onClick={() => router.push('/login')}
                  className="mt-2 font-semibold text-cyan-700 hover:text-cyan-600"
                >
                  Ir a iniciar sesion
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

        .owl {
          position: relative;
          width: 130px;
          height: 122px;
        }

        .owl-face {
          position: absolute;
          left: 0;
          right: 0;
          bottom: 0;
          margin: 0 auto;
          width: 130px;
          height: 100px;
          border-radius: 40px;
          background: #f8fafc;
          border: 4px solid #0f172a;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 16px;
        }

        .owl-ear {
          position: absolute;
          top: 0;
          width: 22px;
          height: 28px;
          background: #f8fafc;
          border: 4px solid #0f172a;
          border-bottom: 0;
          border-radius: 16px 16px 0 0;
        }

        .owl-ear-left {
          left: 20px;
          transform: rotate(-8deg);
        }

        .owl-ear-right {
          right: 20px;
          transform: rotate(8deg);
        }

        .owl-eye {
          width: 19px;
          height: 19px;
          border-radius: 9999px;
          background: #f8fafc;
          border: 2px solid #0f172a;
          box-shadow: 0 0 0 4px #dbeafe;
          position: relative;
          overflow: hidden;
        }

        .owl-pupil {
          position: absolute;
          top: 50%;
          left: 50%;
          width: 9px;
          height: 9px;
          border-radius: 9999px;
          background: #0f172a;
          transform: translate(calc(-50% + var(--look-x, 0px)), calc(-50% + var(--look-y, 0px)));
          transition: transform 120ms ease;
        }

        .owl-beak {
          position: absolute;
          bottom: 26px;
          left: 50%;
          transform: translateX(-50%);
          width: 0;
          height: 0;
          border-left: 8px solid transparent;
          border-right: 8px solid transparent;
          border-top: 12px solid #f59e0b;
        }

        .owl-paw {
          position: absolute;
          top: 44px;
          width: 22px;
          height: 48px;
          border-radius: 9999px;
          background: #e2e8f0;
          border: 3px solid #0f172a;
          transition: transform 220ms ease;
          transform-origin: top center;
        }

        .owl-paw-left {
          left: 20px;
          transform: rotate(18deg) translateY(26px);
        }

        .owl-paw-right {
          right: 20px;
          transform: rotate(-18deg) translateY(26px);
        }

        .owl.cover .owl-paw-left {
          transform: rotate(-6deg) translate(18px, -2px);
        }

        .owl.cover .owl-paw-right {
          transform: rotate(6deg) translate(-18px, -2px);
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
