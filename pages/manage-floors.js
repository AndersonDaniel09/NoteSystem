import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import cookie from 'cookie'
import { FaStickyNote, FaUser, FaFileAlt, FaDoorOpen, FaCog, FaPlus, FaEdit, FaTrash, FaTimes, FaBuilding, FaShoppingBag, FaTshirt, FaExclamationTriangle, FaCheckCircle, FaEye } from 'react-icons/fa'
import useConfirmDialog from '../lib/useConfirmDialog'

export default function Floors() {
  const router = useRouter()
  const { confirmAction, confirmDialog } = useConfirmDialog()
  const [user, setUser] = useState(null)
  const [logoUrl, setLogoUrl] = useState(null)
  const [floors, setFloors] = useState([])
  const [loading, setLoading] = useState(true)
  const [hotelName, setHotelName] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({ floorNumber: '', name: '', description: '' })
  const [showRoomForm, setShowRoomForm] = useState(false)
  const [selectedFloorForRoom, setSelectedFloorForRoom] = useState(null)
  const [roomFormData, setRoomFormData] = useState({ roomNumber: '', name: '', description: '', status: 'available' })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [editing, setEditing] = useState(null)

  useEffect(() => {
    fetchFloors()
    fetchMe()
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

  async function fetchFloors() {
    try {
      const res = await fetch('/api/floors')
      if (res.ok) {
        const data = await res.json()
        setFloors(data)
      }
    } finally {
      setLoading(false)
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!formData.floorNumber || !formData.name) {
      setError('Los campos Número y Nombre son requeridos')
      return
    }

    try {
      const method = editing ? 'PUT' : 'POST'
      const body = editing ? { ...formData, _id: editing } : formData

      const res = await fetch('/api/floors', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      })

      if (res.ok) {
        setSuccess(editing ? 'Piso actualizado' : 'Piso creado')
        setFormData({ floorNumber: '', name: '', description: '' })
        setEditing(null)
        setShowForm(false)
        setTimeout(() => fetchFloors(), 500)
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
      title: 'Eliminar piso',
      message: 'Se eliminaran tambien todas las habitaciones asociadas a este piso.',
      confirmText: 'Eliminar piso',
      cancelText: 'Cancelar',
      tone: 'danger'
    })
    if (!confirmed) return

    try {
      const res = await fetch('/api/floors', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ _id: id })
      })

      if (res.ok) {
        setSuccess('Piso eliminado')
        fetchFloors()
      } else {
        setError('Error al eliminar')
      }
    } catch (err) {
      setError('Error de conexión')
    }
  }

  function startEdit(floor) {
    setEditing(floor._id)
    setFormData({
      floorNumber: floor.floorNumber,
      name: floor.name,
      description: floor.description
    })
    setShowForm(true)
  }

  function openCreateRoomForm(floor) {
    setSelectedFloorForRoom(floor)
    setRoomFormData({ roomNumber: '', name: '', description: '', status: 'available' })
    setShowRoomForm(true)
  }

  async function handleCreateRoom(e) {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!selectedFloorForRoom?._id) {
      setError('No se encontró el piso para crear la habitación')
      return
    }

    if (!roomFormData.roomNumber || !roomFormData.name) {
      setError('Número y nombre de habitación son requeridos')
      return
    }

    try {
      const res = await fetch('/api/rooms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...roomFormData,
          floorId: selectedFloorForRoom._id
        })
      })

      if (res.ok) {
        setSuccess('Habitación creada correctamente')
        setShowRoomForm(false)
        setSelectedFloorForRoom(null)
        setRoomFormData({ roomNumber: '', name: '', description: '', status: 'available' })
      } else {
        const err = await res.json()
        setError(err.error || 'Error al crear habitación')
      }
    } catch (err) {
      setError('Error de conexión al crear habitación')
    }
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
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-10">
                <div>
                  <h2 className="text-4xl md:text-5xl font-bold text-slate-800 flex items-center gap-4">
                    <FaBuilding className="inline" size={32} /> Gestión de Pisos
                  </h2>
                  <p className="text-base text-slate-600 mt-2">Administra los pisos y habitaciones del hotel</p>
                </div>
                <div className="bg-gradient-to-br from-slate-700 to-slate-800 text-white px-8 py-4 rounded-2xl shadow-xl">
                  <div className="text-xs font-semibold uppercase tracking-wider mb-2 text-slate-300">Total Pisos</div>
                  <div className="text-4xl font-bold">{floors.length}</div>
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
                  setFormData({ floorNumber: '', name: '', description: '' })
                }}
                className="mb-8 px-8 py-4 bg-gradient-to-br from-blue-600 to-blue-700 text-white rounded-2xl hover:from-blue-700 hover:to-blue-800 font-bold transition-all shadow-xl hover:shadow-2xl flex items-center gap-2 justify-center text-lg"
              >
                <FaPlus className="inline" size={18} /> Nuevo Piso
              </button>
            ) : (
              <div className="mb-6 bg-gradient-to-br from-white to-blue-50 p-6 rounded-xl shadow-xl border-2 border-blue-200">
                <h2 className="text-2xl font-bold mb-4 text-gray-800 flex items-center gap-2">
                  {editing ? <><FaEdit className="inline" size={20} /> Editar Piso</> : <><FaPlus className="inline" size={20} /> Crear Nuevo Piso</>}
                </h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Número de Piso *</label>
                      <input
                        type="number"
                        value={formData.floorNumber}
                        onChange={e => setFormData({ ...formData, floorNumber: e.target.value })}
                        className="w-full border border-gray-300 p-3 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Ej: 1, 2, 3..."
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Nombre del Piso *</label>
                      <input
                        type="text"
                        value={formData.name}
                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                        className="w-full border border-gray-300 p-3 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Ej: Piso Principal, Primer Piso..."
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Descripción</label>
                    <textarea
                      value={formData.description}
                      onChange={e => setFormData({ ...formData, description: e.target.value })}
                      className="w-full border border-gray-300 p-3 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none h-24"
                      placeholder="Descripción opcional..."
                    />
                  </div>
                  <div className="flex gap-3">
                    <button
                      type="submit"
                      className="flex-1 px-6 py-3 bg-gradient-to-br from-blue-600 to-blue-700 text-white rounded-xl hover:from-blue-700 hover:to-blue-800 font-bold transition shadow-md"
                    >
                      {editing ? 'Actualizar' : 'Crear'} Piso
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowForm(false)
                        setEditing(null)
                        setFormData({ floorNumber: '', name: '', description: '' })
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
              <div className="text-center p-8">Cargando pisos...</div>
            ) : floors.length === 0 ? (
              <div className="text-center p-12 bg-white rounded-lg shadow-md">
                <div className="text-6xl mb-4 flex justify-center text-gray-400">
                  <FaBuilding size={64} />
                </div>
                <p className="text-gray-600 mb-4 text-lg font-semibold">No hay pisos creados aún</p>
                <p className="text-gray-500 text-sm">Comienza creando el primer piso del hotel</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {floors.map(floor => (
                  <div 
                    key={floor._id} 
                    className="bg-gradient-to-br from-white to-blue-50 p-6 rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 border-2 border-blue-100 hover:border-blue-300"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center text-white text-xl font-bold shadow-md">
                          {floor.floorNumber}
                        </div>
                        <div>
                          <h3 className="text-xl font-bold text-gray-800">{floor.name}</h3>
                          <p className="text-sm text-blue-600 font-semibold">Piso {floor.floorNumber}</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="min-h-[60px] mb-4">
                      {floor.description ? (
                        <p className="text-sm text-gray-600 leading-relaxed">{floor.description}</p>
                      ) : (
                        <p className="text-sm text-gray-400 italic">Sin descripción</p>
                      )}
                    </div>
                    
                    {floor.rooms && floor.rooms.length > 0 && (
                      <div className="mb-4 p-3 bg-white rounded-lg border border-blue-200">
                        <div className="flex items-center gap-2 text-sm">
                          <FaDoorOpen className="text-gray-600" size={14} />
                          <span className="text-gray-600">Habitaciones:</span>
                          <span className="font-bold text-blue-600">{floor.rooms.length}</span>
                        </div>
                      </div>
                    )}
                    
                    <div className="grid grid-cols-2 gap-2 pt-4 border-t border-blue-100">
                      <button
                        onClick={() => openCreateRoomForm(floor)}
                        className="px-3 py-2.5 bg-gradient-to-br from-blue-600 to-blue-700 text-white text-sm rounded-lg hover:from-blue-700 hover:to-blue-800 font-bold shadow-md hover:shadow-lg transition-all"
                      >
                        <FaPlus className="inline mr-1" size={12} /> Habitación
                      </button>
                      <button
                        onClick={() => {
                          router.push({
                            pathname: '/manage-rooms',
                            query: { floorId: floor._id }
                          })
                        }}
                        className="px-3 py-2.5 bg-gradient-to-r from-blue-500 to-blue-600 text-white text-sm rounded-lg hover:from-blue-600 hover:to-blue-700 font-semibold shadow-md hover:shadow-lg transition-all"
                      >
                        <FaEye className="inline mr-1" size={12} /> Ver Todas
                      </button>
                      <button
                        onClick={() => startEdit(floor)}
                        className="px-3 py-2.5 bg-gradient-to-r from-gray-500 to-gray-600 text-white text-sm rounded-lg hover:from-gray-600 hover:to-gray-700 font-semibold shadow-md hover:shadow-lg transition-all"
                      >
                        <FaEdit className="inline mr-1" size={12} /> Editar
                      </button>
                      <button
                        onClick={() => handleDelete(floor._id)}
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

      {showRoomForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-lg p-6">
            <h3 className="text-2xl font-bold text-gray-800 mb-2"><FaPlus className="inline mr-2" size={20} /> Crear Habitación</h3>
            <p className="text-sm text-gray-600 mb-4">
              Piso: <span className="font-semibold text-blue-700">{selectedFloorForRoom?.name} (#{selectedFloorForRoom?.floorNumber})</span>
            </p>

            <form onSubmit={handleCreateRoom} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Número de Habitación *</label>
                  <input
                    type="number"
                    value={roomFormData.roomNumber}
                    onChange={e => setRoomFormData({ ...roomFormData, roomNumber: e.target.value })}
                    className="w-full border border-gray-300 p-3 rounded focus:outline-none focus:ring-2 focus:ring-green-500"
                    placeholder="Ej: 101"
                    autoFocus
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Nombre *</label>
                  <input
                    type="text"
                    value={roomFormData.name}
                    onChange={e => setRoomFormData({ ...roomFormData, name: e.target.value })}
                    className="w-full border border-gray-300 p-3 rounded focus:outline-none focus:ring-2 focus:ring-green-500"
                    placeholder="Ej: Habitación Doble"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Estado</label>
                <select
                  value={roomFormData.status}
                  onChange={e => setRoomFormData({ ...roomFormData, status: e.target.value })}
                  className="w-full border border-gray-300 p-3 rounded focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  <option value="available">Disponible</option>
                  <option value="occupied"><FaTimes className="inline" size={12} /> Ocupada</option>
                  <option value="cleaning">Limpieza</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Descripción</label>
                <textarea
                  value={roomFormData.description}
                  onChange={e => setRoomFormData({ ...roomFormData, description: e.target.value })}
                  className="w-full border border-gray-300 p-3 rounded focus:outline-none focus:ring-2 focus:ring-green-500 resize-none h-20"
                  placeholder="Descripción opcional..."
                />
              </div>

              <div className="flex gap-3">
                <button
                  type="submit"
                  className="flex-1 px-4 py-3 bg-green-600 text-white rounded hover:bg-green-700 font-semibold transition"
                >
                  Crear Habitación
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowRoomForm(false)
                    setSelectedFloorForRoom(null)
                  }}
                  className="flex-1 px-4 py-3 bg-gray-300 text-gray-700 rounded hover:bg-gray-400 font-semibold transition"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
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
