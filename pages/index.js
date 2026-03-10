import { useEffect, useState, useRef } from 'react'
import { useRouter } from 'next/router'
import cookie from 'cookie'
import { FaStickyNote, FaCog, FaDoorOpen, FaBell, FaThumbtack, FaFilter, FaSearch, FaFileAlt, FaBuilding, FaShoppingBag, FaTshirt, FaUser, FaPlus, FaEdit, FaTrash, FaListAlt, FaDollarSign, FaCalendarAlt, FaClock, FaEye, FaTimes } from 'react-icons/fa'
import useConfirmDialog from '../lib/useConfirmDialog'

function getColorForDueDate(dueDate) {
  if (!dueDate) return 'gray'
  const now = Date.now()
  const due = new Date(dueDate).getTime()
  const diffMs = due - now
  const diffHours = diffMs / (1000 * 60 * 60)
  if (diffMs <= 0) return 'red'
  if (diffHours <= 48) return 'yellow'
  return 'green'
}

function getDueDateStyles(dueDate, status) {
  // Si la nota está resuelta, devolver estilos normales sin importar la fecha
  if (status === 'resuelta') {
    return {
      cardClass: 'bg-white border-slate-200',
      labelClass: 'text-slate-700 bg-slate-100'
    }
  }
  
  const color = getColorForDueDate(dueDate)
  if (color === 'red') {
    return {
      cardClass: 'bg-red-50 border-red-200',
      labelClass: 'text-red-700 bg-red-100'
    }
  }
  if (color === 'yellow') {
    return {
      cardClass: 'bg-amber-50 border-amber-200',
      labelClass: 'text-amber-700 bg-amber-100'
    }
  }
  if (color === 'green') {
    return {
      cardClass: 'bg-emerald-50 border-emerald-200',
      labelClass: 'text-emerald-700 bg-emerald-100'
    }
  }
  return {
    cardClass: 'bg-white border-slate-200',
    labelClass: 'text-slate-700 bg-slate-100'
  }
}

export default function Home({ user }) {
  const router = useRouter()
  const { confirmAction, confirmDialog } = useConfirmDialog()
  const [notes, setNotes] = useState([])
  const [notifications, setNotifications] = useState([])
  const [showNotifications, setShowNotifications] = useState(false)
  const prevColors = useRef({})
  const [logoUrl, setLogoUrl] = useState(null)
  const [editing, setEditing] = useState(null)
  const [editTitle, setEditTitle] = useState('')
  const [editText, setEditText] = useState('')
  const [editDueDate, setEditDueDate] = useState('')
  const [editPriority, setEditPriority] = useState('normal')
  const [editStatus, setEditStatus] = useState('pendiente')
  const [editAssignee, setEditAssignee] = useState('')
  const [loading, setLoading] = useState(false)
  const [priorityColors, setPriorityColors] = useState({
    low: '#10b981',
    normal: '#3b82f6',
    high: '#ef4444',
  })
  const [floors, setFloors] = useState([])
  const [rooms, setRooms] = useState([])
  const [selectedFloor, setSelectedFloor] = useState('')
  const [selectedRoom, setSelectedRoom] = useState('')
  const [filterMode, setFilterMode] = useState('all') // 'all', 'normal', 'room'
  const [roomDetails, setRoomDetails] = useState({}) // Map roomId -> room info
  const [searchQuery, setSearchQuery] = useState('') // Búsqueda de notas
  const [hotelName, setHotelName] = useState('')

  // Estados para edición de productos y lavandería
  const [categories, setCategories] = useState([])
  const [products, setProducts] = useState([])
  const [laundryServices, setLaundryServices] = useState([])
  const [editingProducts, setEditingProducts] = useState([])
  const [editingLaundry, setEditingLaundry] = useState([])
  const [editSelectedCategory, setEditSelectedCategory] = useState('')
  const [editSelectedProduct, setEditSelectedProduct] = useState('')
  const [editProductQuantity, setEditProductQuantity] = useState('')
  const [editSelectedLaundryService, setEditSelectedLaundryService] = useState('')
  const [editLaundryQuantity, setEditLaundryQuantity] = useState('')
  const [editingRoomId, setEditingRoomId] = useState('')
  const [editingFloorId, setEditingFloorId] = useState('')

  function getStatusMeta(status) {
    if (status === 'resuelta') return { label: 'RESUELTA', className: 'text-emerald-700 bg-emerald-100' }
    if (status === 'en_proceso') return { label: 'EN PROCESO', className: 'text-blue-700 bg-blue-100' }
    return { label: 'PENDIENTE', className: 'text-amber-700 bg-amber-100' }
  }

  useEffect(() => { 
    fetchNotes()
    fetchSettings()
    fetchFloors()
    fetchCategories()
    fetchProducts()
    fetchLaundryServices()
    if (router.query.roomId) {
      setSelectedRoom(router.query.roomId)
      setFilterMode('room')
    }
  }, [router.query.roomId])

  useEffect(() => {
    const id = setInterval(checkColors, 60 * 1000)
    return () => clearInterval(id)
  }, [notes])

  useEffect(() => {
    // Ejecutar checkColors inmediatamente cuando notes cambia
    checkColors()
  }, [notes])

  useEffect(() => {
    fetchNotesByFilter()
  }, [filterMode, selectedRoom, selectedFloor])

  useEffect(() => {
    if (selectedFloor) {
      fetchRoomsByFloor(selectedFloor)
      setSelectedRoom('')
    } else {
      setRooms([])
      setSelectedRoom('')
    }
  }, [selectedFloor])

  async function fetchNotesByFilter() {
    try {
      setLoading(true)
      let url = '/api/notes'
      if (filterMode === 'normal') {
        url = '/api/notes?normalOnly=true'
      }
      // Para 'room' y 'all', traer todas las notas
      // El filtrado se hará en el frontend con getFilteredNotes()
      
      const res = await fetch(url)
      const data = await res.json()
      setNotes(data)
      // No inicializar prevColors aquí para permitir notificaciones en primera carga
    } finally {
      setLoading(false)
    }
  }

  function getFilteredNotes() {
    let filtered = notes

    // Filtrar por tipo primero
    if (filterMode === 'normal') {
      filtered = filtered.filter(note => !note.roomId)
    } else if (filterMode === 'room') {
      filtered = filtered.filter(note => note.roomId)
    }

    // Si no hay búsqueda, retornar las notas filtradas por tipo
    if (!searchQuery.trim()) {
      return filtered
    }

    // Aplicar búsqueda
    const query = searchQuery.toLowerCase()
    
    return filtered.filter(note => {
      // Buscar por número de habitación
      if (note.roomId && roomDetails[note.roomId]) {
        const room = roomDetails[note.roomId]
        if (room.roomNumber.toString().includes(query)) {
          return true
        }
      }

      // Buscar en título
      if (note.title && note.title.toLowerCase().includes(query)) {
        return true
      }

      // Buscar en descripción
      if (note.text && note.text.toLowerCase().includes(query)) {
        return true
      }

      // Buscar por responsable
      if (note.assignee && note.assignee.toLowerCase().includes(query)) {
        return true
      }

      return false
    })
  }

  async function fetchFloors() {
    try {
      const res = await fetch('/api/floors')
      if (res.ok) {
        const data = await res.json()
        setFloors(data)
        // Cargar habitaciones para todos los pisos
        if (data.length > 0) {
          const allRooms = []
          for (const floor of data) {
            const roomRes = await fetch(`/api/rooms?floorId=${floor._id}`)
            if (roomRes.ok) {
              const roomData = await roomRes.json()
              allRooms.push(...roomData)
            }
          }
          setRooms(allRooms)
          // Build room details map
          const details = {}
          allRooms.forEach(r => {
            details[r._id] = r
          })
          setRoomDetails(prev => ({ ...prev, ...details }))
        }
      }
    } catch (err) {
      console.error('Error fetching floors:', err)
    }
  }

  async function fetchRoomsByFloor(floorId) {
    try {
      const res = await fetch(`/api/rooms?floorId=${floorId}`)
      if (res.ok) {
        const data = await res.json()
        setRooms(data)
        // Build room details map
        const details = {}
        data.forEach(r => {
          details[r._id] = r
        })
        setRoomDetails(prev => ({ ...prev, ...details }))
      }
    } catch (err) {
      console.error('Error fetching rooms:', err)
    }
  }

  // Fetch initial notes
  async function fetchNotes() {
    await fetchNotesByFilter()
  }

  async function fetchSettings() {
    try {
      const res = await fetch('/api/user-settings')
      if (res.ok) {
        const data = await res.json()
        if (data.priorityColors) {
          setPriorityColors(data.priorityColors)
        }
        setLogoUrl(data.logoUrl || null)
        setHotelName(data.hotelName || '')
      }
    } catch (err) {
      console.error('Error fetching settings:', err)
    }
  }

  async function fetchCategories() {
    try {
      const res = await fetch('/api/product-categories')
      if (res.ok) {
        const data = await res.json()
        setCategories(data)
      }
    } catch (err) {
      console.error('Error fetching categories:', err)
    }
  }

  async function fetchProducts() {
    try {
      const res = await fetch('/api/products')
      if (res.ok) {
        const data = await res.json()
        setProducts(data)
      }
    } catch (err) {
      console.error('Error fetching products:', err)
    }
  }

  async function fetchLaundryServices() {
    try {
      const res = await fetch('/api/laundry-services')
      if (res.ok) {
        const data = await res.json()
        setLaundryServices(data)
      }
    } catch (err) {
      console.error('Error fetching laundry services:', err)
    }
  }

  function checkColors() {
    const newColors = {}
    notes.forEach(n => {
      // No generar notificaciones para notas resueltas
      if (n.status === 'resuelta') {
        return
      }
      
      const c = getColorForDueDate(n.dueDate)
      newColors[n._id] = c
      const prev = prevColors.current[n._id]
      
      // Generar notificación si:
      // 1. Es la primera carga (prev === undefined) y está en rojo
      // 2. O hay transición a rojo (prev !== 'red' && c === 'red')
      if (c === 'red' && (!prev || prev !== 'red')) {
        // Verificar si ya existe notificación para esta nota
        setNotifications(s => {
          const exists = s.some(notif => notif.noteId === n._id)
          if (exists) return s
          
          return [
            {
              id: Date.now() + Math.random(),
              noteId: n._id,
              text: `La nota "${n.title || 'Sin título'}" llegó o superó su fecha límite.`
            },
            ...s
          ]
        })
      }
    })
    prevColors.current = newColors
  }

  function startEdit(n) {
    setEditing(n._id)
    setEditTitle(n.title || '')
    setEditText(n.text || '')
    setEditDueDate(n.dueDate || '')
    setEditPriority(n.priority || 'normal')
    setEditStatus(n.status || 'pendiente')
    setEditAssignee(n.assignee || '')
    setEditingProducts(n.products || [])
    setEditingLaundry(n.laundryServices || [])
    setEditSelectedCategory('')
    setEditSelectedProduct('')
    setEditProductQuantity('')
    setEditSelectedLaundryService('')
    setEditLaundryQuantity('')
    
    // Cargar roomId si existe
    if (n.roomId) {
      setEditingRoomId(n.roomId)
      const room = roomDetails[n.roomId]
      if (room) {
        setEditingFloorId(room.floorId)
      }
    } else {
      setEditingRoomId('')
      setEditingFloorId('')
    }
  }

  function handleEditAddProduct() {
    if (!editSelectedProduct || !editProductQuantity) return
    
    const product = products.find(p => p._id === editSelectedProduct)
    if (!product) return

    const quantity = parseInt(editProductQuantity)
    if (quantity <= 0) return

    const subtotal = product.price * quantity
    setEditingProducts([...editingProducts, {
      productId: product._id,
      productName: product.name,
      categoryName: categories.find(c => c._id === product.categoryId)?.name || '',
      price: product.price,
      quantity,
      subtotal
    }])

    setEditProductQuantity('')
    setEditSelectedProduct('')
    setEditSelectedCategory('')
  }

  function handleEditRemoveProduct(index) {
    setEditingProducts(editingProducts.filter((_, i) => i !== index))
  }

  function handleEditAddLaundry() {
    if (!editSelectedLaundryService || !editLaundryQuantity) return

    const service = laundryServices.find(s => s._id === editSelectedLaundryService)
    if (!service) return

    const quantity = parseInt(editLaundryQuantity)
    if (quantity <= 0) return

    const subtotal = service.price * quantity
    setEditingLaundry([...editingLaundry, {
      serviceId: service._id,
      name: service.name,
      price: service.price,
      quantity,
      subtotal
    }])

    setEditLaundryQuantity('')
    setEditSelectedLaundryService('')
  }

  function handleEditRemoveLaundry(index) {
    setEditingLaundry(editingLaundry.filter((_, i) => i !== index))
  }

  function calculateEditingTotal() {
    const productsTotal = editingProducts.reduce((sum, p) => sum + p.subtotal, 0)
    const laundryTotal = editingLaundry.reduce((sum, l) => sum + l.subtotal, 0)
    return productsTotal + laundryTotal
  }

  async function saveEdit() {
    if (!editing) return
    await fetch('/api/notes', { 
      method: 'PUT', 
      headers: { 'Content-Type': 'application/json' }, 
      body: JSON.stringify({ 
        _id: editing, 
        title: editTitle, 
        text: editText, 
        dueDate: editDueDate || null, 
        priority: editPriority,
        status: editStatus,
        assignee: editAssignee,
        roomId: editingRoomId || null,
        products: editingProducts,
        laundryServices: editingLaundry,
        totalAmount: calculateEditingTotal()
      }) 
    })
    
    // Si se marca como resuelto, eliminar la notificación asociada
    if (editStatus === 'resuelta') {
      setNotifications(s => s.filter(n => n.noteId !== editing))
    }
    
    setEditing(null)
    setEditingRoomId('')
    setEditingFloorId('')
    fetchNotesByFilter()
  }

  async function deleteNote(id) {
    const confirmed = await confirmAction({
      title: 'Eliminar nota',
      message: 'Esta accion eliminara la nota seleccionada de forma permanente.',
      confirmText: 'Si, eliminar',
      cancelText: 'Cancelar',
      tone: 'danger'
    })
    if (!confirmed) return
    await fetch('/api/notes', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ _id: id }) })
    fetchNotesByFilter()
  }

  function getRoomBadge(note) {
    if (note.roomId) {
      const room = roomDetails[note.roomId]
      if (room) {
        const floor = floors.find(f => f._id === room.floorId)
        return `${floor ? 'P' + floor.floorNumber + ' ' : ''}Hab. ${room.roomNumber}`
      }
      return 'Habitación'
    }
    return 'Nota Normal'
  }

  const filteredNotes = getFilteredNotes()
  const metrics = {
    total: filteredNotes.length,
    pendientes: filteredNotes.filter(n => (n.status || 'pendiente') === 'pendiente').length,
    enProceso: filteredNotes.filter(n => n.status === 'en_proceso').length,
    resueltas: filteredNotes.filter(n => n.status === 'resuelta').length,
    ingresos: filteredNotes.reduce((sum, n) => sum + (n.totalAmount || 0), 0)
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
              <h1 className="text-xl md:text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                NoteSystem
              </h1>
              {hotelName && <p className="text-xs text-gray-500">{hotelName}</p>}
              <p className="text-xs text-gray-500 hidden md:block">Sistema de gestión hotelera</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <button
                onClick={() => setShowNotifications(v => !v)}
                className="relative bg-amber-100 hover:bg-amber-200 w-9 h-9 rounded-full flex items-center justify-center transition"
                title="Notificaciones"
              >
                <FaBell className="text-amber-700" size={18} />
                {notifications.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] px-1 flex items-center justify-center">
                    {notifications.length > 99 ? '99+' : notifications.length}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 max-h-80 overflow-y-auto bg-white border border-gray-200 rounded-xl shadow-xl z-50">
                  <div className="px-4 py-3 border-b border-gray-100">
                    <h3 className="text-sm font-bold text-gray-800">Notificaciones</h3>
                  </div>
                  {notifications.length === 0 ? (
                    <div className="p-4 text-sm text-gray-500">No hay notificaciones.</div>
                  ) : (
                    <div className="divide-y divide-gray-100">
                      {notifications.map(n => (
                        <div key={n.id} className="px-4 py-3 flex items-start justify-between gap-2">
                          <div className="flex-1">
                            <p className="text-sm text-gray-700 leading-snug mb-2">{n.text}</p>
                            {n.noteId && (
                              <button
                                onClick={() => {
                                  setShowNotifications(false)
                                  router.push(`/notes/${n.noteId}`)
                                }}
                                className="text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded"
                              >
                                Ver nota
                              </button>
                            )}
                          </div>
                          <button
                            onClick={() => setNotifications(s => s.filter(x => x.id !== n.id))}
                            className="text-gray-400 hover:text-gray-700 font-bold"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
            <div className="bg-blue-100 w-9 h-9 rounded-full flex items-center justify-center">
              <FaUser className="text-blue-700" size={14} />
            </div>
            <div className="leading-tight">
              <div className="text-sm font-semibold text-gray-800">{user?.email?.split('@')[0] || 'Usuario'}</div>
              <div className="text-xs text-gray-500 uppercase hidden sm:block">Admin</div>
            </div>
          </div>
        </div>
      </header>

      {/* Apartados de Vista + Buscador */}
      <div className="bg-gray-50 border-b border-gray-200 px-3 md:px-8 py-2 md:py-3">
        <div className="flex gap-2 flex-wrap items-center justify-between">
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => {
                setFilterMode('all')
                setSelectedFloor('')
                setSelectedRoom('')
              }}
              className={`px-6 py-2 rounded-lg font-semibold text-sm transition ${
                filterMode === 'all' 
                  ? 'bg-blue-600 text-white shadow-md' 
                  : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
              }`}
            >
              <FaListAlt className="inline mr-2" size={14} /> Todas las Notas
            </button>
            
            <button
              onClick={() => {
                setFilterMode('normal')
                setSelectedFloor('')
                setSelectedRoom('')
              }}
              className={`px-6 py-2 rounded-lg font-semibold text-sm transition ${
                filterMode === 'normal' 
                  ? 'bg-blue-600 text-white shadow-md' 
                  : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
              }`}
            >
              <FaStickyNote className="inline mr-2" size={14} /> Solo Notas Normales
            </button>
            
            <button
              onClick={() => {
                setFilterMode('room')
                setSelectedFloor('')
                setSelectedRoom('')
              }}
              className={`px-6 py-2 rounded-lg font-semibold text-sm transition ${
                filterMode === 'room' 
                  ? 'bg-blue-600 text-white shadow-md' 
                  : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
              }`}
            >
              <FaDoorOpen className="inline mr-2" size={14} /> Notas de Habitaciones
            </button>
          </div>

          <div className="w-full md:w-64 md:ml-auto relative">
            <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={14} />
            <input
              type="text"
              placeholder="Buscar..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full border border-gray-300 px-4 py-2 pl-10 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            />
          </div>
        </div>
      </div>

      <div className="flex flex-1 min-h-0 flex-col md:flex-row overflow-hidden">
        {/* Sidebar Izquierda */}
        <aside className="w-full md:w-72 md:h-full shrink-0 bg-white border-b md:border-b-0 md:border-r border-gray-200 flex flex-col">
          <div className="p-3 md:p-4 space-y-2 flex-1">
            <div className="flex md:block gap-2 overflow-x-auto md:overflow-visible pb-1 md:pb-0">
              <button
                onClick={() => router.push('/')}
                className="w-full text-left px-3 py-2 rounded-md text-sm font-semibold bg-gray-100 text-gray-900 whitespace-nowrap"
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
                className="w-full text-left px-3 py-2 rounded-md text-sm font-semibold text-gray-800 hover:bg-gray-100 whitespace-nowrap"
              >
                <FaTshirt className="inline mr-2" size={14} /> Lavandería
              </button>
            </div>

            {/* Información de filtro activo */}
            {selectedRoom && (
              <div className="pt-4 border-t border-gray-200">
                <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="text-xs font-semibold text-blue-900 mb-2"><FaFilter className="inline mr-1" size={12} /> Filtrando por:</div>
                  <div className="text-xs text-blue-800 bg-white p-2 rounded font-semibold">
                    <FaDoorOpen className="inline mr-1" size={12} /> {rooms.find(r => r._id === selectedRoom)?.name}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Sección inferior del sidebar */}
          <div className="mt-auto p-3 md:p-4 border-t border-gray-200 flex md:block gap-2 overflow-x-auto md:overflow-visible">
            <button
              onClick={() => router.push('/settings')}
              className="w-full text-left px-3 py-2 rounded-md text-sm font-semibold text-gray-800 hover:bg-gray-100 whitespace-nowrap"
            >
              <FaCog className="inline mr-2" size={16} /> Configuración
            </button>
            <button 
              onClick={async () => { await fetch('/api/auth/logout'); window.location.reload() }} 
              className="w-full text-left px-3 py-2 rounded-md text-sm font-semibold text-red-600 hover:bg-red-50 whitespace-nowrap"
            >
              <FaDoorOpen className="inline mr-2" size={16} /> Cerrar Sesión
            </button>
          </div>
        </aside>

        {/* Contenido Principal */}
        <div className="flex-1 min-h-0 overflow-auto">
          <div className="p-3 md:p-8">
            <section>
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mb-10">
                <div>
                  <h2 className="text-4xl md:text-5xl font-bold text-slate-800 flex items-center gap-4">
                    <FaThumbtack className="text-blue-600" size={32} /> Mis Notas
                  </h2>
                  <p className="text-base text-slate-600 mt-2">Gestiona y organiza tus notas hoteleras</p>
                </div>
                <div className="flex items-center gap-5">
                  <div className="bg-gradient-to-br from-slate-700 to-slate-800 text-white px-8 py-4 rounded-2xl shadow-xl">
                    <div className="text-xs font-semibold uppercase tracking-wider mb-2 text-slate-300">Total Notas</div>
                    <div className="text-4xl font-bold">{metrics.total}</div>
                  </div>
                  <button
                    onClick={() => router.push('/create-note')}
                    className="bg-gradient-to-br from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-6 py-4 rounded-2xl font-semibold transition shadow-xl hover:shadow-2xl flex items-center gap-2"
                  >
                    <FaPlus className="inline" size={16} /> Nueva Nota
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-5 gap-5 mb-10">
                <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200 hover:shadow-xl transition">
                  <div className="text-xs text-slate-500 uppercase font-bold tracking-wide mb-2">Pendientes</div>
                  <div className="text-3xl font-bold text-amber-600">{metrics.pendientes}</div>
                </div>
                <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200 hover:shadow-xl transition">
                  <div className="text-xs text-slate-500 uppercase font-bold tracking-wide mb-2">En Proceso</div>
                  <div className="text-3xl font-bold text-blue-600">{metrics.enProceso}</div>
                </div>
                <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200 hover:shadow-xl transition">
                  <div className="text-xs text-slate-500 uppercase font-bold tracking-wide mb-2">Resueltas</div>
                  <div className="text-3xl font-bold text-emerald-600">{metrics.resueltas}</div>
                </div>
                <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200 hover:shadow-xl transition">
                  <div className="text-xs text-slate-500 uppercase font-bold tracking-wide mb-2">Ingresos</div>
                  <div className="text-3xl font-bold text-slate-700">${metrics.ingresos.toLocaleString()}</div>
                </div>
                <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200 hover:shadow-xl transition">
                  <div className="text-xs text-slate-500 uppercase font-bold tracking-wide mb-2">Cumplimiento</div>
                  <div className="text-3xl font-bold text-blue-600">
                    {metrics.total > 0 ? Math.round((metrics.resueltas / metrics.total) * 100) : 0}%
                  </div>
                </div>
              </div>

              {loading ? (
                <div className="text-center p-12 text-slate-500 text-lg">Cargando notas…</div>
              ) : notes.length === 0 ? (
                <div className="text-center p-16 text-slate-600 bg-white rounded-2xl shadow-xl border border-slate-200">
                  <div className="text-6xl mb-6">📭</div>
                  <p className="text-2xl font-bold mb-4 text-slate-800">No hay notas aún</p>
                  <p className="mb-8 text-slate-600 text-lg">Comienza creando tu primera nota haciendo clic en el botón "Nueva Nota"</p>
                  <button
                    onClick={() => router.push('/create-note')}
                    className="inline-block bg-blue-600 text-white px-8 py-4 rounded-xl hover:bg-blue-700 font-semibold transition shadow-lg"
                  >
                    <FaPlus className="inline mr-2" size={16} /> Crear Primera Nota
                  </button>
                </div>
              ) : filteredNotes.length === 0 ? (
                <div className="text-center p-16 text-slate-600 bg-white rounded-2xl shadow-xl border border-slate-200">
                  <div className="mb-6 flex justify-center">
                    <FaSearch className="text-slate-400" size={64} />
                  </div>
                  <p className="text-2xl font-bold mb-4 text-slate-800">No se encontraron notas</p>
                  <p className="mb-8 text-slate-600 text-lg">No hay notas que coincidan con "{searchQuery}"</p>
                  <button
                    onClick={() => setSearchQuery('')}
                    className="inline-block bg-blue-600 text-white px-8 py-4 rounded-xl hover:bg-blue-700 font-semibold transition shadow-lg"
                  >
                    🔄 Limpiar búsqueda
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {filteredNotes.map(n => {
                    const priorityColor = priorityColors[n.priority] || priorityColors.normal
                    const hasProducts = n.products && n.products.length > 0
                    const hasLaundry = n.laundryServices && n.laundryServices.length > 0
                    const totalAmount = n.totalAmount || 0
                    const status = getStatusMeta(n.status)
                    const dueStyles = getDueDateStyles(n.dueDate, n.status)
                    
                    return (
                      <div 
                        key={n._id} 
                        className={`p-6 rounded-2xl shadow-lg hover:shadow-2xl transition flex flex-col border-l-4 border ${dueStyles.cardClass}`}
                        style={{ borderLeftColor: priorityColor, minHeight: '450px' }}
                      >
                        {/* Room and Priority badges */}
                        <div className="flex justify-between items-start mb-3 gap-2">
                          <div className="flex gap-2 flex-wrap flex-1">
                            <span className="text-xs font-bold text-blue-700 bg-blue-100 px-3 py-1.5 rounded-lg">
                              {getRoomBadge(n)}
                            </span>
                            <span className={`text-xs font-bold px-3 py-1.5 rounded-lg ${status.className}`}>
                              {status.label}
                            </span>
                          </div>
                          <span className="text-xs font-bold text-slate-600 bg-slate-100 px-3 py-1.5 rounded-lg whitespace-nowrap">
                            {n.priority === 'high' ? 'ALTA' : n.priority === 'low' ? 'BAJA' : 'NORMAL'}
                          </span>
                        </div>
                        
                        <div 
                          className="w-2 h-2 rounded-full mb-3"
                          style={{ backgroundColor: priorityColor }}
                        />

                        {/* Título y contenido */}
                        <div className="flex-1 mb-4">
                          {n.title && (
                            <h3 className="text-slate-900 font-bold text-lg mb-3 line-clamp-2">
                              {n.title}
                            </h3>
                          )}
                          <p className="text-slate-700 text-sm break-words line-clamp-2">
                            {n.text || '(Sin descripción)'}
                          </p>
                        </div>

                        {/* Mini Factura - Resumen de Productos/Servicios */}
                        {(hasProducts || hasLaundry || totalAmount > 0) && (
                          <div className="mb-4 p-4 bg-slate-50 rounded-xl border border-slate-200">
                            <div className="text-xs font-bold text-slate-700 mb-3"><FaListAlt className="inline mr-1" size={12} /> Mini Factura</div>
                            
                            {hasProducts && (
                              <div className="mb-2">
                                <div className="text-xs text-slate-600 font-bold mb-1"><FaShoppingBag className="inline mr-1" size={12} /> Productos:</div>
                                {n.products.slice(0, 2).map((prod, idx) => (
                                  <div key={idx} className="text-xs text-slate-600 ml-2">
                                    • {prod.productName} x{prod.quantity} - ${prod.subtotal.toLocaleString()}
                                  </div>
                                ))}
                                {n.products.length > 2 && (
                                  <div className="text-xs text-slate-500 ml-2 italic">
                                    + {n.products.length - 2} más...
                                  </div>
                                )}
                              </div>
                            )}

                            {hasLaundry && (
                              <div className="mb-2">
                                <div className="text-xs text-slate-600 font-bold mb-1"><FaTshirt className="inline mr-1" size={12} /> Lavandería:</div>
                                {n.laundryServices.slice(0, 2).map((serv, idx) => (
                                  <div key={idx} className="text-xs text-slate-600 ml-2">
                                    • {serv.name} x{serv.quantity} - ${serv.subtotal.toLocaleString()}
                                  </div>
                                ))}
                                {n.laundryServices.length > 2 && (
                                  <div className="text-xs text-slate-500 ml-2 italic">
                                    + {n.laundryServices.length - 2} más...
                                  </div>
                                )}
                              </div>
                            )}

                            <div className="pt-2 border-t border-slate-300 mt-2">
                              <div className="text-sm font-bold text-emerald-700">
                                <FaDollarSign className="inline mr-1" size={12} /> Total: ${totalAmount.toLocaleString()}
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Fechas */}
                        <div className="text-xs text-slate-600 mb-4 space-y-1.5">
                          {n.assignee && (
                            <div>
                              <span className="font-bold"><FaUser className="inline mr-1" size={11} /> Responsable:</span> {n.assignee}
                            </div>
                          )}
                          {n.createdAt && (
                            <div>
                              <span className="font-bold"><FaCalendarAlt className="inline mr-1" size={11} /> Creada:</span> {new Date(n.createdAt).toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                            </div>
                          )}
                          {n.dueDate && (
                            <div>
                              <span className={`inline-block px-3 py-1.5 rounded-lg font-bold ${dueStyles.labelClass}`}>
                                <FaClock className="inline mr-1" size={11} /> Vence: {new Date(n.dueDate).toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Botones */}
                        <div className="flex gap-2 pt-4 border-t border-slate-200">
                          <button 
                            onClick={() => router.push(`/notes/${n._id}`)} 
                            className="flex-1 text-sm bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-xl transition font-bold flex items-center justify-center gap-1 shadow-md"
                          >
                            <FaEye className="inline" size={14} /> Ver
                          </button>
                          <button 
                            onClick={() => startEdit(n)} 
                            className="flex-1 text-sm bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl transition font-bold shadow-md"
                          >
                            <FaEdit className="inline mr-1" size={14} /> Editar
                          </button>
                          <button 
                            onClick={() => deleteNote(n._id)} 
                            className="flex-1 text-sm bg-red-600 hover:bg-red-700 text-white py-3 rounded-xl transition font-bold shadow-md"
                          >
                            <FaTrash className="inline" size={12} />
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

      {editing && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-2xl w-full max-w-md max-h-[80vh] overflow-y-auto">
            <h3 className="text-xl font-bold mb-4 text-gray-800">Editar nota</h3>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-1">Título</label>
                <input 
                  value={editTitle} 
                  onChange={e => setEditTitle(e.target.value)} 
                  className="border border-gray-300 p-3 w-full rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Título de la nota..."
                />
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-1">Descripción</label>
                <textarea 
                  value={editText} 
                  onChange={e => setEditText(e.target.value)} 
                  className="border border-gray-300 p-3 w-full rounded focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none h-28"
                  placeholder="Descripción de la nota..."
                />
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-1">Fecha de vencimiento</label>
                <input 
                  value={editDueDate} 
                  onChange={e => setEditDueDate(e.target.value)} 
                  type="datetime-local" 
                  className="border border-gray-300 p-3 w-full rounded focus:outline-none focus:ring-2 focus:ring-blue-500" 
                />
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-1">Prioridad</label>
                <select 
                  value={editPriority} 
                  onChange={e => setEditPriority(e.target.value)} 
                  className="border border-gray-300 p-3 w-full rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="low">Baja</option>
                  <option value="normal">Normal</option>
                  <option value="high">Alta</option>
                </select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-semibold text-gray-700 block mb-1">Estado</label>
                  <select
                    value={editStatus}
                    onChange={e => setEditStatus(e.target.value)}
                    className="border border-gray-300 p-3 w-full rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="pendiente">Pendiente</option>
                    <option value="en_proceso">En Proceso</option>
                    <option value="resuelta">Resuelta</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-700 block mb-1">Responsable</label>
                  <input
                    value={editAssignee}
                    onChange={e => setEditAssignee(e.target.value)}
                    className="border border-gray-300 p-3 w-full rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Nombre o área"
                    maxLength={60}
                  />
                </div>
              </div>

              {/* Selector de Habitación */}
              <div className="border-t pt-4">
                <h4 className="text-sm font-bold text-gray-800 mb-3"><FaDoorOpen className="inline mr-1" size={14} /> Tipo de Nota</h4>
                <div className="space-y-3">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input 
                      type="radio" 
                      checked={!editingRoomId} 
                      onChange={() => {
                        setEditingRoomId('')
                        setEditingFloorId('')
                      }}
                      className="w-4 h-4"
                    />
                    <span className="text-sm text-gray-700"><FaStickyNote className="inline mr-1" size={12} /> Nota Normal</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input 
                      type="radio" 
                      checked={!!editingRoomId} 
                      onChange={() => setEditingRoomId('placeholder')}
                      className="w-4 h-4"
                    />
                    <span className="text-sm text-gray-700"><FaDoorOpen className="inline mr-1" size={12} /> Nota de Habitación</span>
                  </label>
                </div>

                {editingRoomId && editingRoomId !== 'placeholder' && (
                  <div className="mt-4 space-y-3">
                    <div>
                      <label className="text-xs font-semibold text-gray-700 block mb-1">Selecciona Piso</label>
                      <select
                        value={editingFloorId}
                        onChange={e => {
                          setEditingFloorId(e.target.value)
                          setEditingRoomId('')
                        }}
                        className="w-full border border-gray-300 p-2 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="">-- Selecciona --</option>
                        {floors.map(f => (
                          <option key={f._id} value={f._id}>Piso {f.floorNumber} - {f.name}</option>
                        ))}
                      </select>
                    </div>

                    {editingFloorId && (
                      <div>
                        <label className="text-xs font-semibold text-gray-700 block mb-1">Selecciona Habitación</label>
                        <select
                          value={editingRoomId}
                          onChange={e => setEditingRoomId(e.target.value)}
                          className="w-full border border-gray-300 p-2 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="">-- Selecciona --</option>
                          {rooms.filter(r => r.floorId === editingFloorId).map(r => (
                            <option key={r._id} value={r._id}>Hab. {r.roomNumber} - {r.name}</option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Productos */}
              <div className="border-t pt-4">
                <h4 className="text-sm font-bold text-slate-800 mb-3"><FaShoppingBag className="inline mr-2" size={14} /> Agregar Productos</h4>
                <div className="bg-blue-50 p-4 rounded-xl border border-blue-200 space-y-3 mb-4">
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Categoría</label>
                    <select
                      value={editSelectedCategory}
                      onChange={e => {
                        setEditSelectedCategory(e.target.value)
                        setEditSelectedProduct('')
                      }}
                      className="w-full border border-slate-300 p-3 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">-- Selecciona --</option>
                      {categories.map(c => (
                        <option key={c._id} value={c._id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                  
                  {editSelectedCategory && (
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">Producto</label>
                      <select
                        value={editSelectedProduct}
                        onChange={e => setEditSelectedProduct(e.target.value)}
                        className="w-full border border-slate-300 p-3 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="">-- Selecciona --</option>
                        {products.filter(p => p.categoryId === editSelectedCategory).map(p => (
                          <option key={p._id} value={p._id}>{p.name} - ${p.price.toLocaleString()}</option>
                        ))}
                      </select>
                    </div>
                  )}

                  {editSelectedProduct && (
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">Cantidad</label>
                      <input
                        type="number"
                        min="1"
                        value={editProductQuantity}
                        onChange={e => setEditProductQuantity(e.target.value)}
                        className="w-full border border-slate-300 p-3 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="1"
                      />
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleEditAddProduct}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl text-sm font-bold transition shadow-md"
                  >
                    <FaPlus className="inline mr-2" size={12} /> Agregar Producto
                  </button>
                </div>

                {editingProducts.length > 0 && (
                  <div className="space-y-2">
                    {editingProducts.map((prod, idx) => (
                      <div key={idx} className="flex justify-between items-center bg-slate-50 p-4 rounded-xl text-sm border border-slate-200 shadow-sm">
                        <div>
                          <p className="font-bold text-slate-800">{prod.productName}</p>
                          <p className="text-xs text-slate-600">${prod.price.toLocaleString()} × {prod.quantity} = ${prod.subtotal.toLocaleString()}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleEditRemoveProduct(idx)}
                          className="text-red-600 hover:text-red-800 font-bold px-2"
                        >
                          <FaTimes size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Lavandería */}
              <div className="border-t pt-4">
                <h4 className="text-sm font-bold text-slate-800 mb-3"><FaTshirt className="inline mr-2" size={14} /> Agregar Lavandería</h4>
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3 mb-4">
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Servicio</label>
                    <select
                      value={editSelectedLaundryService}
                      onChange={e => setEditSelectedLaundryService(e.target.value)}
                      className="w-full border border-slate-300 p-3 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">-- Selecciona --</option>
                      {laundryServices.map(s => (
                        <option key={s._id} value={s._id}>{s.name} - ${s.price.toLocaleString()}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Cantidad</label>
                    <input
                      type="number"
                      min="1"
                      value={editLaundryQuantity}
                      onChange={e => setEditLaundryQuantity(e.target.value)}
                      className="w-full border border-slate-300 p-3 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="1"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={handleEditAddLaundry}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl text-sm font-bold transition shadow-md"
                  >
                    <FaPlus className="inline mr-2" size={12} /> Agregar Servicio
                  </button>
                </div>

                {editingLaundry.length > 0 && (
                  <div className="space-y-2">
                    {editingLaundry.map((serv, idx) => (
                      <div key={idx} className="flex justify-between items-center bg-slate-50 p-4 rounded-xl text-sm border border-slate-200 shadow-sm">
                        <div>
                          <p className="font-bold text-slate-800">{serv.name}</p>
                          <p className="text-xs text-slate-600">${serv.price.toLocaleString()} × {serv.quantity} = ${serv.subtotal.toLocaleString()}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleEditRemoveLaundry(idx)}
                          className="text-red-600 hover:text-red-800 font-bold px-2"
                        >
                          <FaTimes size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Total */}
              {(editingProducts.length > 0 || editingLaundry.length > 0) && (
                <div className="bg-emerald-50 border-2 border-emerald-500 p-4 rounded-xl text-center">
                  <p className="text-xs text-slate-600 font-bold mb-1">Total:</p>
                  <p className="text-2xl font-bold text-emerald-700">${calculateEditingTotal().toLocaleString()}</p>
                </div>
              )}
            </div>
            <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-200">
              <button 
                onClick={() => setEditing(null)} 
                className="px-6 py-3 text-slate-700 bg-slate-200 rounded-xl hover:bg-slate-300 font-bold transition shadow-md"
              >
                Cancelar
              </button>
              <button 
                onClick={saveEdit} 
                className="px-6 py-3 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 font-bold transition shadow-md"
              >
                Guardar
              </button>
            </div>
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

  return { props: { user: { _id: payload.sub, email: payload.email || null } } }
}
