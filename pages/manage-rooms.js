import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import cookie from 'cookie'
import { FaStickyNote, FaUser, FaFileAlt, FaCog, FaDoorOpen, FaPlus, FaEdit, FaTrash, FaBed, FaBuilding, FaShoppingBag, FaTshirt, FaExclamationTriangle, FaCheckCircle, FaBroom, FaEye } from 'react-icons/fa'
import useConfirmDialog from '../lib/useConfirmDialog'

export default function ManageRooms() {
  const router = useRouter()
  const { confirmAction, confirmDialog } = useConfirmDialog()
  const { floorId } = router.query
  const [user, setUser] = useState(null)
  const [logoUrl, setLogoUrl] = useState(null)
  const [floor, setFloor] = useState(null)
  const [rooms, setRooms] = useState([])
  const [loading, setLoading] = useState(true)
  const [hotelName, setHotelName] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({ roomNumber: '', name: '', description: '', status: 'available' })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [editing, setEditing] = useState(null)

  useEffect(() => {
    if (floorId) {
      fetchFloor()
      fetchRooms()
    }
    fetchMe()
  }, [floorId])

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

  async function fetchFloor() {
    try {
      const res = await fetch('/api/floors')
      if (res.ok) {
        const floors = await res.json()
        const f = floors.find(fl => fl._id === floorId)
        setFloor(f)
      }
    } catch (err) {
      console.error(err)
    }
  }

  async function fetchRooms() {
    try {
      const res = await fetch(`/api/rooms?floorId=${floorId}`)
      if (res.ok) {
        const data = await res.json()
        setRooms(data)
      }
    } finally {
      setLoading(false)
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!formData.roomNumber || !formData.name) {
      setError('Los campos Número y Nombre son requeridos')
      return
    }

    try {
      const method = editing ? 'PUT' : 'POST'
      const body = editing 
        ? { ...formData, _id: editing } 
        : { ...formData, floorId }

      const res = await fetch('/api/rooms', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      })

      if (res.ok) {
        setSuccess(editing ? 'Habitación actualizada' : 'Habitación creada')
        setFormData({ roomNumber: '', name: '', description: '', status: 'available' })
        setEditing(null)
        setShowForm(false)
        setTimeout(() => fetchRooms(), 500)
      } else {
        const err = await res.json()
        setError(err.error || 'Error al guardar')
      }
    } catch (err) {
      setError('Error de conexión')
    }
  }

  async function handleDelete(id) {
    const confirmed = await confirmAction({
      title: 'Eliminar habitacion',
      message: 'La habitacion seleccionada sera eliminada de forma permanente.',
      confirmText: 'Eliminar habitacion',
      cancelText: 'Cancelar',
      tone: 'danger'
    })
    if (!confirmed) return

    try {
      const res = await fetch('/api/rooms', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ _id: id })
      })

      if (res.ok) {
        setSuccess('Habitación eliminada')
        fetchRooms()
      } else {
        setError('Error al eliminar')
      }
    } catch (err) {
      setError('Error de conexión')
    }
  }

  function startEdit(room) {
    setEditing(room._id)
    setFormData({
      roomNumber: room.roomNumber,
      name: room.name,
      description: room.description,
      status: room.status
    })
    setShowForm(true)
  }

  const getStatusColor = (status) => {
    switch(status) {
      case 'available': return 'bg-green-100 text-green-800'
      case 'occupied': return 'bg-red-100 text-red-800'
      case 'cleaning': return 'bg-yellow-100 text-yellow-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusLabel = (status) => {
    switch(status) {
      case 'available': return <><FaCheckCircle className="inline" size={12} /> Disponible</>
      case 'occupied': return <><FaCheckCircle className="inline" size={12} /> Ocupada</>
      case 'cleaning': return <><FaBroom className="inline" size={12} /> Limpieza</>
      default: return status
    }
  }

  if (!floorId) return <div>Cargando...</div>

  return (
    <main className="h-screen bg-gray-100 flex flex-col overflow-hidden">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="px-3 md:px-6 py-3 md:py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-md border border-gray-300 bg-white flex items-center justify-center overflow-hidden flex-shrink-0">
              {logoUrl ? (
                <img src={logoUrl} alt="Logo" className="w-full h-full object-contain" onError={(e) => e.target.style.display = 'none'} />
              ) : (
                <FaStickyNote className="text-blue-600" size={20} />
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
                className="w-full text-left px-3 py-3 rounded-md text-sm font-semibold text-gray-800 hover:bg-gray-100 whitespace-nowrap"
              >
                <FaFileAlt className="inline mr-2" size={16} /> Panel Principal
              </button>
              <button
                onClick={() => router.push('/manage-floors')}
                className="w-full text-left px-3 py-3 rounded-md text-sm font-semibold bg-gray-100 text-gray-900 whitespace-nowrap"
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
                    <FaBed className="inline" size={32} /> Gestión de Habitaciones
                  </h2>
                  <p className="text-base text-slate-600 mt-2">{floor?.name || 'Selecciona un piso'} - Administra las habitaciones</p>
                </div>
                <div className="bg-gradient-to-br from-slate-700 to-slate-800 text-white px-8 py-4 rounded-2xl shadow-xl">
                  <div className="text-xs font-semibold uppercase tracking-wider mb-2 text-slate-300">Total Habitaciones</div>
                  <div className="text-4xl font-bold">{rooms.length}</div>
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

              {!showForm ? (
                <button
                  onClick={() => {
                    setShowForm(true)
                    setEditing(null)
                    setFormData({ roomNumber: '', name: '', description: '', status: 'available' })
                  }}
                  className="mb-8 px-8 py-4 bg-gradient-to-br from-blue-600 to-blue-700 text-white rounded-2xl hover:from-blue-700 hover:to-blue-800 font-bold transition-all shadow-xl hover:shadow-2xl flex items-center gap-2 justify-center text-lg"
                >
                  <FaPlus className="inline" size={18} /> Nueva Habitación
                </button>
              ) : (
                <div className="mb-6 bg-gradient-to-br from-white to-blue-50 p-8 rounded-2xl shadow-xl border-2 border-blue-200">
                  <h2 className="text-2xl font-bold mb-6 text-slate-800 flex items-center gap-2">
                    {editing ? <><FaEdit className="inline" size={20} /> Editar Habitación</> : <><FaPlus className="inline" size={20} /> Crear Nueva Habitación</>}
                  </h2>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Número de Habitación *</label>
                        <input
                          type="number"
                          value={formData.roomNumber}
                          onChange={e => setFormData({ ...formData, roomNumber: e.target.value })}
                          className="w-full border border-gray-300 p-3 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="Ej: 101, 102..."
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Nombre *</label>
                        <input
                          type="text"
                          value={formData.name}
                          onChange={e => setFormData({ ...formData, name: e.target.value })}
                          className="w-full border border-gray-300 p-3 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="Ej: Habitación Doble..."
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Estado</label>
                      <select
                        value={formData.status}
                        onChange={e => setFormData({ ...formData, status: e.target.value })}
                        className="w-full border border-gray-300 p-3 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="available">Disponible</option>
                        <option value="occupied">Ocupada</option>
                        <option value="cleaning">Limpieza</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Descripción</label>
                      <textarea
                        value={formData.description}
                        onChange={e => setFormData({ ...formData, description: e.target.value })}
                        className="w-full border border-gray-300 p-3 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none h-20"
                        placeholder="Descripción opcional..."
                      />
                    </div>
                    <div className="flex gap-3">
                      <button
                        type="submit"
                        className="flex-1 px-6 py-3 bg-gradient-to-br from-blue-600 to-blue-700 text-white rounded-xl hover:from-blue-700 hover:to-blue-800 font-bold transition shadow-md"
                      >
                        {editing ? 'Actualizar' : 'Crear'} Habitación
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowForm(false)
                          setEditing(null)
                          setFormData({ roomNumber: '', name: '', description: '', status: 'available' })
                        }}
                        className="flex-1 px-6 py-3 bg-slate-200 text-slate-700 rounded-xl hover:bg-slate-300 font-bold transition shadow-md"
                      >
                        Cancelar
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {loading ? (
                <div className="text-center p-8">Cargando habitaciones...</div>
              ) : rooms.length === 0 ? (
                <div className="text-center p-12 bg-white rounded-lg shadow-md">
                  <FaDoorOpen className="mx-auto text-gray-400 mb-4" size={64} />
                  <p className="text-gray-600 mb-4 text-lg font-semibold">No hay habitaciones creadas en este piso</p>
                  <p className="text-gray-500 text-sm">Comienza creando la primera habitación</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                  {rooms.map(room => {
                    const isAvailable = room.status === 'available'
                    const isOccupied = room.status === 'occupied'
                    const isCleaning = room.status === 'cleaning'
                    
                    let gradientClass = 'from-white to-emerald-50'
                    let borderClass = 'border-emerald-200 hover:border-emerald-400'
                    let badgeClass = 'bg-emerald-100 text-emerald-700 border-emerald-300'
                    
                    if (isOccupied) {
                      gradientClass = 'from-white to-red-50'
                      borderClass = 'border-red-200 hover:border-red-400'
                      badgeClass = 'bg-red-100 text-red-700 border-red-300'
                    } else if (isCleaning) {
                      gradientClass = 'from-white to-amber-50'
                      borderClass = 'border-amber-200 hover:border-amber-400'
                      badgeClass = 'bg-amber-100 text-amber-700 border-amber-300'
                    }
                    
                    return (
                      <div 
                        key={room._id} 
                        className={`bg-gradient-to-br ${gradientClass} p-6 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 border-2 ${borderClass} flex flex-col`}
                      >
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center gap-3 flex-1">
                            <div className={`w-14 h-14 ${isAvailable ? 'bg-gradient-to-br from-emerald-600 to-emerald-700' : isOccupied ? 'bg-gradient-to-br from-red-600 to-red-700' : 'bg-gradient-to-br from-amber-600 to-amber-700'} rounded-xl flex items-center justify-center text-white text-xl font-bold shadow-lg`}>
                              {room.roomNumber}
                            </div>
                            <div className="flex-1 min-w-0">
                              <h3 className="text-xl font-bold text-slate-800 truncate">{room.name}</h3>
                              <p className="text-xs text-slate-500">Habitación {room.roomNumber}</p>
                            </div>
                          </div>
                        </div>
                        
                        <div className={`mb-4 px-4 py-2.5 ${badgeClass} rounded-xl border text-center font-bold text-sm`}>
                          {getStatusLabel(room.status)}
                        </div>
                        
                        <div className="min-h-[60px] mb-4 flex-1">
                          {room.description ? (
                            <p className="text-sm text-slate-600 leading-relaxed">{room.description}</p>
                          ) : (
                            <p className="text-sm text-slate-400 italic">Sin descripción</p>
                          )}
                        </div>
                        
                        <div className="grid grid-cols-3 gap-2 pt-4 border-t border-slate-200">
                          <button
                            onClick={() => {
                              router.push({
                                pathname: '/',
                                query: { roomId: room._id }
                              })
                            }}
                            className="px-3 py-2.5 bg-gradient-to-br from-blue-600 to-blue-700 text-white text-sm rounded-xl hover:from-blue-700 hover:to-blue-800 font-bold shadow-md hover:shadow-lg transition-all"
                            title="Ver notas"
                          >
                            <FaEye size={16} />
                          </button>
                          <button
                            onClick={() => startEdit(room)}
                            className="px-3 py-2.5 bg-gradient-to-br from-slate-600 to-slate-700 text-white text-sm rounded-xl hover:from-slate-700 hover:to-slate-800 font-bold shadow-md hover:shadow-lg transition-all"
                            title="Editar"
                          >
                            <FaEdit size={16} />
                          </button>
                          <button
                            onClick={() => handleDelete(room._id)}
                            className="px-3 py-2.5 bg-gradient-to-br from-red-600 to-red-700 text-white text-sm rounded-xl hover:from-red-700 hover:to-red-800 font-bold shadow-md hover:shadow-lg transition-all"
                            title="Eliminar"
                          >
                            <FaTrash size={16} />
                          </button>
                        </div>
                      </div>
                    )
                  })}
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
