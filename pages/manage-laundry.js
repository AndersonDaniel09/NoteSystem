import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import cookie from 'cookie'
import { FaStickyNote, FaUser, FaFileAlt, FaCog, FaDoorOpen, FaPlus, FaEdit, FaTrash, FaTshirt, FaBuilding, FaShoppingBag, FaExclamationTriangle, FaCheckCircle } from 'react-icons/fa'
import useConfirmDialog from '../lib/useConfirmDialog'

export default function ManageLaundry() {
  const router = useRouter()
  const { confirmAction, confirmDialog } = useConfirmDialog()
  const [user, setUser] = useState(null)
  const [logoUrl, setLogoUrl] = useState(null)
  const [hotelName, setHotelName] = useState('')
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)
  
  // Service form states
  const [showServiceForm, setShowServiceForm] = useState(false)
  const [serviceFormData, setServiceFormData] = useState({ name: '', price: '' })
  const [editingService, setEditingService] = useState(null)
  
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    fetchMe()
    fetchServices()
  }, [])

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
      setUser(null)
    }
  }

  async function fetchServices() {
    try {
      const res = await fetch('/api/laundry-services')
      if (res.ok) {
        const data = await res.json()
        setServices(data)
      }
    } catch (err) {
      console.error('Error fetching services:', err)
    } finally {
      setLoading(false)
    }
  }

  async function handleServiceSubmit(e) {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!serviceFormData.name || !serviceFormData.price) {
      setError('Nombre y precio son requeridos')
      return
    }

    try {
      const method = editingService ? 'PUT' : 'POST'
      const url = editingService ? `/api/laundry-services/${editingService._id}` : '/api/laundry-services'
      
      const payload = {
        name: serviceFormData.name,
        price: parseFloat(serviceFormData.price)
      }

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      if (!res.ok) {
        const data = await res.json()
        setError(data.error || 'Error al guardar el servicio')
        return
      }

      setSuccess(`Servicio ${editingService ? 'actualizado' : 'creado'} exitosamente`)
      setShowServiceForm(false)
      setEditingService(null)
      setServiceFormData({ name: '', price: '' })
      fetchServices()
    } catch (err) {
      setError('Error: ' + err.message)
    }
  }

  function startEditService(service) {
    setEditingService(service)
    setServiceFormData({
      name: service.name,
      price: service.price.toString()
    })
    setShowServiceForm(true)
  }

  async function deleteServiceHandler(serviceId) {
    const confirmed = await confirmAction({
      title: 'Eliminar servicio',
      message: 'Este servicio de lavanderia sera eliminado de forma permanente.',
      confirmText: 'Eliminar servicio',
      cancelText: 'Cancelar',
      tone: 'danger'
    })
    if (!confirmed) return

    try {
      const res = await fetch(`/api/laundry-services/${serviceId}`, {
        method: 'DELETE'
      })

      if (!res.ok) {
        const data = await res.json()
        setError(data.error || 'Error al eliminar el servicio')
        return
      }

      setSuccess('Servicio eliminado')
      fetchServices()
    } catch (err) {
      setError('Error: ' + err.message)
    }
  }

  const totalAmount = services.reduce((sum, s) => sum + s.price, 0)

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-100 flex flex-col">
        <header className="bg-white shadow-md">
          <div className="px-8 py-5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <FaStickyNote className="text-blue-600" size={32} />
              <h1 className="text-3xl font-bold text-gray-800">NoteSystem</h1>
            </div>
          </div>
        </header>
        <div className="flex items-center justify-center flex-1">
          <p className="text-gray-600 text-lg">Cargando...</p>
        </div>
      </main>
    )
  }

  return (
    <main className="h-screen bg-gray-100 flex flex-col overflow-hidden">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="px-3 md:px-6 py-3 md:py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-md border border-gray-300 bg-white flex items-center justify-center overflow-hidden flex-shrink-0">
              {logoUrl ? (
                <img src={logoUrl} alt="Logo" className="w-full h-full object-contain" onError={(e) => e.target.style.display = 'none'} />
              ) : (
                <FaStickyNote className="text-blue-600" size={24} />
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
              <div className="text-sm font-semibold text-gray-800">{user?.email?.split('@')[0] || 'Usuario'}</div>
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
                className="w-full text-left px-3 py-2 rounded-md text-sm font-semibold text-gray-800 hover:bg-gray-100 whitespace-nowrap"
              >
                <FaFileAlt className="inline mr-2" size={14} /> Panel Principal
              </button>
              <button
                onClick={() => router.push('/manage-floors')}
                className="w-full text-left px-3 py-2 rounded-md text-sm font-semibold text-gray-800 hover:bg-gray-100 whitespace-nowrap"
              >
                <FaBuilding className="inline mr-2" size={14} /> Pisos y Habitaciones
              </button>
              <button
                onClick={() => router.push('/manage-products')}
                className="w-full text-left px-3 py-2 rounded-md text-sm font-semibold text-gray-800 hover:bg-gray-100 whitespace-nowrap"
              >
                <FaShoppingBag className="inline mr-2" size={14} /> Productos
              </button>
              <button
                onClick={() => router.push('/manage-laundry')}
                className="w-full text-left px-3 py-2 rounded-md text-sm font-semibold bg-gray-100 text-gray-900 whitespace-nowrap"
              >
                <FaTshirt className="inline mr-1" size={14} /> Lavandería
              </button>
            </div>
          </div>

          {/* Sección inferior del sidebar */}
          <div className="mt-auto p-3 md:p-4 border-t border-gray-200 flex md:block gap-2 overflow-x-auto md:overflow-visible">
            <button
              onClick={() => router.push('/settings')}
              className="w-full text-left px-3 py-3 rounded-md text-sm font-semibold text-gray-800 hover:bg-gray-100 whitespace-nowrap"
            >
              <FaCog className="inline mr-2" size={16} /> Configuración
            </button>
            <button 
              onClick={async () => { await fetch('/api/auth/logout'); window.location.reload() }} 
              className="w-full text-left px-3 py-3 rounded-md text-sm font-semibold text-red-600 hover:bg-red-50 whitespace-nowrap"
            >
              <FaDoorOpen className="inline mr-2" size={16} /> Cerrar Sesión
            </button>
          </div>
        </aside>

        <div className="flex-1 min-h-0 overflow-auto">
          <div className="p-3 md:p-8">
            <section>
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-8">
                <div>
                  <h2 className="text-4xl md:text-5xl font-bold text-slate-800 flex items-center gap-4">
                    <FaTshirt className="inline" size={32} /> Gestión de Lavandería
                  </h2>
                  <p className="text-base text-slate-600 mt-2">Administra los servicios de lavandería del hotel</p>
                </div>
                <div className="bg-gradient-to-br from-slate-700 to-slate-800 text-white px-8 py-4 rounded-2xl shadow-xl">
                  <div className="text-xs font-semibold uppercase tracking-wider mb-2 text-slate-300">Total Servicios</div>
                  <div className="text-4xl font-bold">{services.length}</div>
                </div>
              </div>

              {error && (
                <div className="mb-6 p-5 bg-red-50 border-l-4 border-red-600 text-red-700 rounded-xl shadow-lg flex items-center gap-3">
                    <FaExclamationTriangle className="text-red-600" size={24} />
                    <span className="font-bold text-base">{error}</span>
                </div>
              )}
              {success && (
                <div className="mb-6 p-5 bg-emerald-50 border-l-4 border-emerald-600 text-emerald-700 rounded-xl shadow-lg flex items-center gap-3">
                    <FaCheckCircle className="text-emerald-600" size={24} />
                    <span className="font-bold text-base">{success}</span>
                </div>
              )}

              {/* Modal para crear/editar servicios */}
              {showServiceForm && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                  <div className="bg-gradient-to-br from-white to-blue-50 p-8 rounded-2xl shadow-2xl w-full max-w-md border-2 border-blue-200">
                    <h2 className="text-2xl font-bold mb-6 text-slate-800">{editingService ? <><FaEdit className="inline mr-2" size={20} /> Editar Servicio</> : <><FaPlus className="inline mr-2" size={20} /> Crear Nuevo Servicio</>}</h2>
                    <form onSubmit={handleServiceSubmit} className="space-y-4">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Nombre del Servicio *</label>
                        <input
                          type="text"
                          value={serviceFormData.name}
                          onChange={e => setServiceFormData({ ...serviceFormData, name: e.target.value })}
                          className="w-full border border-gray-300 p-3 rounded focus:outline-none focus:ring-2 focus:ring-cyan-500"
                          placeholder="Ej: Zapatos, Gorra, Medias..."
                          autoFocus
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Precio *</label>
                        <input
                          type="number"
                          step="0.01"
                          value={serviceFormData.price}
                          onChange={e => setServiceFormData({ ...serviceFormData, price: e.target.value })}
                          className="w-full border border-gray-300 p-3 rounded focus:outline-none focus:ring-2 focus:ring-cyan-500"
                          placeholder="Ej: 5000"
                        />
                      </div>
                      <div className="flex gap-3">
                        <button
                          type="submit"
                          className="flex-1 px-6 py-3 bg-gradient-to-br from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl font-bold transition shadow-md"
                        >
                          {editingService ? 'Actualizar' : 'Crear'} Servicio
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setShowServiceForm(false)
                            setEditingService(null)
                          }}
                          className="flex-1 px-6 py-3 bg-slate-200 text-slate-700 hover:bg-slate-300 rounded-xl font-bold transition shadow-md"
                        >
                          Cancelar
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}

              {!showServiceForm && (
                <button
                  onClick={() => {
                    setShowServiceForm(true)
                    setEditingService(null)
                    setServiceFormData({ name: '', price: '' })
                  }}
                  className="mb-8 px-8 py-4 bg-gradient-to-br from-blue-600 to-blue-700 text-white rounded-2xl hover:from-blue-700 hover:to-blue-800 font-bold transition-all shadow-xl hover:shadow-2xl flex items-center gap-2 justify-center text-lg"
                >
                  <FaPlus className="inline" size={18} /> Nuevo Servicio
                </button>
              )}

              {services.length === 0 ? (
                <div className="text-center p-12 bg-white rounded-lg shadow-md">
                  <div className="text-6xl mb-4 flex justify-center text-gray-400">
                    <FaTshirt size={64} />
                  </div>
                  <p className="text-gray-600 mb-4 text-lg font-semibold">No hay servicios creados aún</p>
                  <p className="text-gray-500 text-sm">Crea tu primer servicio de lavandería para empezar</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                  {services.map((service, idx) => (
                    <div key={service._id} className="bg-gradient-to-br from-white to-blue-50 p-6 rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 border-2 border-blue-100 hover:border-blue-300">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center text-white text-xl font-bold shadow-md">
                            {idx + 1}
                          </div>
                          <div>
                            <h3 className="text-xl font-bold text-gray-800">{service.name}</h3>
                            <p className="text-sm text-blue-600 font-semibold">Servicio {idx + 1}</p>
                          </div>
                        </div>
                      </div>

                      <div className="min-h-[60px] mb-4">
                        <p className="text-sm text-gray-400 italic">Servicio de lavandería</p>
                      </div>

                      <div className="mb-4 p-3 bg-white rounded-lg border border-blue-200">
                        <div className="flex items-center gap-2 text-sm">
                          <FaTshirt className="text-gray-600" size={14} />
                          <span className="text-gray-600">Precio:</span>
                          <span className="font-bold text-blue-600">$ {service.price.toLocaleString()}</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 pt-4 border-t border-blue-100">
                        <button
                          onClick={() => startEditService(service)}
                          className="px-3 py-2.5 bg-gradient-to-r from-gray-500 to-gray-600 text-white text-sm rounded-lg hover:from-gray-600 hover:to-gray-700 font-semibold shadow-md hover:shadow-lg transition-all"
                        >
                          <FaEdit className="inline mr-1" size={12} /> Editar
                        </button>
                        <button
                          onClick={() => deleteServiceHandler(service._id)}
                          className="px-3 py-2.5 bg-gradient-to-r from-red-500 to-red-600 text-white text-sm rounded-lg hover:from-red-600 hover:to-red-700 font-semibold shadow-md hover:shadow-lg transition-all"
                        >
                          <FaTrash className="inline mr-1" size={12} /> Eliminar
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
      {confirmDialog}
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
      }
    }
  }
  return { props: {} }
}
