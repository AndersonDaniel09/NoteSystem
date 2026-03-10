import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import cookie from 'cookie'
import { FaStickyNote, FaUser, FaFileAlt, FaCog, FaDoorOpen, FaUpload, FaBuilding, FaShoppingBag, FaTshirt } from 'react-icons/fa'

export default function Settings({ user: serverUser }) {
  const router = useRouter()
  const [user, setUser] = useState(serverUser || null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [darkMode, setDarkMode] = useState(false)
  const [logoUrl, setLogoUrl] = useState(null)
  const [hotelName, setHotelName] = useState('')
  const [colors, setColors] = useState({
    low: '#10b981',
    normal: '#3b82f6',
    high: '#ef4444',
  })

  useEffect(() => {
    fetchMe()
    fetchSettings()

    const savedDarkMode = localStorage.getItem('darkMode') === 'true'
    setDarkMode(savedDarkMode)
    applyTheme(savedDarkMode)
  }, [])

  function applyTheme(isDark) {
    document.documentElement.classList.toggle('dark', isDark)
    document.body.classList.toggle('dark', isDark)
    window.dispatchEvent(new CustomEvent('theme-change', { detail: { dark: isDark } }))
  }

  async function fetchMe() {
    try {
      const res = await fetch('/api/auth/me')
      if (res.ok) {
        const data = await res.json()
        setUser(data.user)
        setLogoUrl(data.user.logoUrl || null)
        setHotelName(data.user.hotelName || '')
      }
    } catch (err) {
      setUser(serverUser || null)
    }
  }

  async function fetchSettings() {
    try {
      const res = await fetch('/api/user-settings')
      if (res.ok) {
        const data = await res.json()
        if (data.priorityColors) {
          setColors(data.priorityColors)
        }
        if (data.logoUrl) {
          setLogoUrl(data.logoUrl)
        }
        if (data.hotelName) {
          setHotelName(data.hotelName)
        }
      }
    } catch (err) {
      console.error('Error fetching settings:', err)
    } finally {
      setLoading(false)
    }
  }

  function updateColor(priority, value) {
    setColors(prev => ({ ...prev, [priority]: value }))
  }

  async function handleSave() {
    setSaving(true)
    setMessage('')

    try {
      const res = await fetch('/api/user-settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ priorityColors: colors, logoUrl, hotelName }),
      })

      if (res.ok) {
        setMessage('Configuración guardada')
        setTimeout(() => setMessage(''), 2500)
        window.dispatchEvent(new CustomEvent('logo-change', { detail: { logoUrl, hotelName } }))
      } else {
        setMessage('Error al guardar')
      }
    } catch (err) {
      setMessage('Error de conexión')
    } finally {
      setSaving(false)
    }
  }

  function toggleDarkMode() {
    const next = !darkMode
    setDarkMode(next)
    localStorage.setItem('darkMode', String(next))
    applyTheme(next)
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-sm text-gray-600">Cargando configuración...</div>
      </main>
    )
  }

  const username = user?.email?.split('@')[0] || 'Usuario'

  return (
    <main className="h-screen bg-gray-100 flex flex-col overflow-hidden">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="px-3 md:px-6 py-3 md:py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-md border border-gray-300 bg-white flex items-center justify-center overflow-hidden flex-shrink-0">
              {logoUrl ? (
                <img src={logoUrl} alt="Logo" className="w-full h-full object-contain" onError={(e) => e.target.style.display = 'none'} />
              ) : (
                <FaStickyNote className="text-gray-600" size={20} />
              )}
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-gray-800">NoteSystem</h1>
              {hotelName && <p className="text-xs text-gray-600">{hotelName}</p>}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-blue-100 w-9 h-9 rounded-full flex items-center justify-center">
              <FaUser className="text-blue-600" size={16} />
            </div>
            <div className="leading-tight">
              <div className="text-sm font-semibold text-gray-800">{username}</div>
              <div className="text-xs text-gray-500 uppercase hidden sm:block">Admin</div>
            </div>
          </div>
        </div>
      </header>

      <div className="flex flex-1 min-h-0 flex-col md:flex-row overflow-hidden">
        <aside className="w-full md:w-72 md:h-full shrink-0 bg-white border-b md:border-b-0 md:border-r border-gray-200 flex flex-col">
          <div className="p-3 md:p-4 space-y-2 flex-1">
            <div className="flex md:block gap-2 overflow-x-auto md:overflow-visible pb-1 md:pb-0">
              <button
                onClick={() => router.push('/')}
                className="w-full text-left px-3 py-3 rounded-md text-sm font-semibold text-gray-800 hover:bg-gray-100 whitespace-nowrap"
              >
                <FaFileAlt className="inline mr-2" size={16} /> Panel Principal
              </button>
              <button
                onClick={() => router.push('/manage-floors')}
                className="w-full text-left px-3 py-3 rounded-md text-sm font-semibold text-gray-800 hover:bg-gray-100 whitespace-nowrap"
              >
                <FaBuilding className="inline mr-2" size={16} /> Pisos y Habitaciones
              </button>
              <button
                onClick={() => router.push('/manage-products')}
                className="w-full text-left px-3 py-3 rounded-md text-sm font-semibold text-gray-800 hover:bg-gray-100 whitespace-nowrap"
              >
                <FaShoppingBag className="inline mr-2" size={16} /> Productos
              </button>
              <button
                onClick={() => router.push('/manage-laundry')}
                className="w-full text-left px-3 py-3 rounded-md text-sm font-semibold text-gray-800 hover:bg-gray-100 whitespace-nowrap"
              >
                <FaTshirt className="inline mr-2" size={16} /> Lavandería
              </button>
            </div>
          </div>

          <div className="mt-auto p-3 md:p-4 border-t border-gray-200 flex md:block gap-2 overflow-x-auto md:overflow-visible">
            <button
              onClick={() => router.push('/settings')}
              className="w-full text-left px-3 py-2 rounded-md text-sm font-semibold bg-gray-100 text-gray-900 whitespace-nowrap"
            >
              <FaCog className="inline mr-2" size={14} /> Configuración
            </button>
            <button
              onClick={async () => {
                await fetch('/api/auth/logout')
                window.location.reload()
              }}
              className="w-full text-left px-3 py-2 rounded-md text-sm font-semibold text-red-600 hover:bg-red-50 whitespace-nowrap"
            >
              <FaDoorOpen className="inline mr-2" size={14} /> Cerrar Sesión
            </button>
          </div>
        </aside>

        <section className="flex-1 min-h-0 overflow-auto p-3 md:p-5">
          <div className="max-w-4xl mx-auto space-y-4">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2"><FaCog size={24} /> Configuración</h2>
              <button
                onClick={handleSave}
                disabled={saving}
                className="px-4 py-2 text-sm font-semibold text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50"
              >
                {saving ? 'Guardando...' : 'Guardar cambios'}
              </button>
            </div>

            {message && (
              <div
                className={`px-3 py-2 rounded-md text-sm ${
                  message.includes('guardada')
                    ? 'bg-green-100 text-green-700 border border-green-200'
                    : 'bg-red-100 text-red-700 border border-red-200'
                }`}
              >
                {message}
              </div>
            )}

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
              <h3 className="text-base font-semibold text-gray-800 mb-1 flex items-center gap-2"><FaBuilding size={16} /> Nombre del hotel</h3>
              <p className="text-xs text-gray-600 mb-3">Ingresa el nombre de tu hotel que se mostrará en la interfaz</p>
              <input
                type="text"
                value={hotelName || ''}
                onChange={e => setHotelName(e.target.value)}
                placeholder="Ej: Hotel Vista Hermosa"
                className="w-full px-3 py-2 rounded-md border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
              <h3 className="text-base font-semibold text-gray-800 mb-1 flex items-center gap-2"><FaUpload size={16} /> Logo del sistema</h3>
              <p className="text-xs text-gray-600 mb-3">Ingresa la URL de tu logo personalizado (ej: https://ejemplo.com/logo.png)</p>

              <div className="space-y-3">
                <input
                  type="text"
                  value={logoUrl || ''}
                  onChange={e => setLogoUrl(e.target.value || null)}
                  placeholder="https://ejemplo.com/logo.png"
                  className="w-full px-3 py-2 rounded-md border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />

                {logoUrl && (
                  <div className="p-3 rounded-md border border-gray-200 bg-gray-50 flex items-center justify-center">
                    <div className="p-2 bg-white rounded-md border border-gray-200">
                      <img src={logoUrl} alt="Logo preview" className="h-12 w-auto max-w-xs object-contain" onError={(e) => e.target.src = ''} />
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-semibold text-gray-800 flex items-center gap-2"><FaCog size={16} /> Modo oscuro</h3>
                  <p className="text-xs text-gray-600">Activa o desactiva el tema oscuro y guarda la preferencia localmente.</p>
                </div>

                <button
                  onClick={toggleDarkMode}
                  className={`relative inline-flex h-7 w-14 items-center rounded-full transition-colors ${
                    darkMode ? 'bg-blue-600' : 'bg-gray-300'
                  }`}
                  aria-label="Alternar modo oscuro"
                >
                  <span
                    className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                      darkMode ? 'translate-x-8' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
              <h3 className="text-base font-semibold text-gray-800 mb-1 flex items-center gap-2"><FaCog size={16} /> Colores de prioridad</h3>
              <p className="text-xs text-gray-600 mb-3">Personaliza colores para prioridad baja, normal y alta.</p>

              <div className="space-y-3">
                <div className="p-3 rounded-md border border-gray-200 bg-gray-50">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-gray-800">Prioridad baja</p>
                      <p className="text-xs text-gray-600">Notas menos urgentes</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={colors.low}
                        onChange={e => updateColor('low', e.target.value)}
                        className="w-10 h-10 rounded cursor-pointer border border-gray-300"
                      />
                      <span className="text-xs font-mono px-2 py-1 rounded bg-white border border-gray-300 text-gray-700">
                        {colors.low}
                      </span>
                    </div>
                  </div>
                  <div style={{ backgroundColor: colors.low }} className="h-2 rounded mt-2" />
                </div>

                <div className="p-3 rounded-md border border-gray-200 bg-gray-50">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-gray-800">Prioridad normal</p>
                      <p className="text-xs text-gray-600">Notas de seguimiento regular</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={colors.normal}
                        onChange={e => updateColor('normal', e.target.value)}
                        className="w-10 h-10 rounded cursor-pointer border border-gray-300"
                      />
                      <span className="text-xs font-mono px-2 py-1 rounded bg-white border border-gray-300 text-gray-700">
                        {colors.normal}
                      </span>
                    </div>
                  </div>
                  <div style={{ backgroundColor: colors.normal }} className="h-2 rounded mt-2" />
                </div>

                <div className="p-3 rounded-md border border-gray-200 bg-gray-50">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-gray-800">Prioridad alta</p>
                      <p className="text-xs text-gray-600">Notas urgentes o críticas</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={colors.high}
                        onChange={e => updateColor('high', e.target.value)}
                        className="w-10 h-10 rounded cursor-pointer border border-gray-300"
                      />
                      <span className="text-xs font-mono px-2 py-1 rounded bg-white border border-gray-300 text-gray-700">
                        {colors.high}
                      </span>
                    </div>
                  </div>
                  <div style={{ backgroundColor: colors.high }} className="h-2 rounded mt-2" />
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  )
}

export async function getServerSideProps(context) {
  const { req } = context
  const cookies = req.headers.cookie || ''
  const parsed = cookie.parse(cookies || '')
  const token = parsed.token
  const { verifyToken } = require('../lib/auth')
  const payload = verifyToken(token)

  if (!payload) {
    return {
      redirect: {
        destination: '/login',
        permanent: false,
      },
    }
  }

  return { props: { user: { _id: payload.sub, email: payload.email || null } } }
}
