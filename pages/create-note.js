import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import cookie from 'cookie'
import { FaStickyNote, FaDoorOpen, FaBuilding, FaPlus, FaTimes, FaExclamationTriangle, FaBox, FaTshirt, FaShoppingBag, FaListAlt, FaFileAlt, FaCog, FaUser } from 'react-icons/fa'

export default function CreateNote() {
  const [title, setTitle] = useState('')
  const [text, setText] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [priority, setPriority] = useState('normal')
  const [status, setStatus] = useState('pendiente')
  const [assignee, setAssignee] = useState('')
  const [roomId, setRoomId] = useState('')
  const [noteType, setNoteType] = useState('normal')
  const [floors, setFloors] = useState([])
  const [rooms, setRooms] = useState([])
  const [selectedFloor, setSelectedFloor] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showCreateRoomModal, setShowCreateRoomModal] = useState(false)
  const [showCreateFloorModal, setShowCreateFloorModal] = useState(false)
  const [roomFormData, setRoomFormData] = useState({ roomNumber: '', name: '', status: 'available', floorId: '' })
  const [floorFormData, setFloorFormData] = useState({ floorNumber: '', name: '', description: '' })
  const [creatingRoom, setCreatingRoom] = useState(false)
  const [creatingFloor, setCreatingFloor] = useState(false)

  // New state for products and laundry
  const [categories, setCategories] = useState([])
  const [products, setProducts] = useState([])
  const [laundryServices, setLaundryServices] = useState([])
  const [selectedProducts, setSelectedProducts] = useState([])
  const [selectedLaundry, setSelectedLaundry] = useState([])
  const [selectedCategory, setSelectedCategory] = useState('')
  const [selectedProduct, setSelectedProduct] = useState('')
  const [productQuantity, setProductQuantity] = useState('')
  const [selectedLaundryService, setSelectedLaundryService] = useState('')
  const [laundryQuantity, setLaundryQuantity] = useState('')

  // State para modal de nota duplicada
  const [showDuplicateNoteModal, setShowDuplicateNoteModal] = useState(false)
  const [duplicateNoteData, setDuplicateNoteData] = useState(null)
  const [mergingNote, setMergingNote] = useState(false)
  const [user, setUser] = useState(null)

  const router = useRouter()

  useEffect(() => {
    fetchMe()
    fetchFloors()
    fetchCategories()
    fetchProducts()
    fetchLaundryServices()
  }, [])

  async function fetchMe() {
    try {
      const res = await fetch('/api/auth/me')
      if (res.ok) {
        const data = await res.json()
        setUser(data.user)
      }
    } catch (err) {
      setUser(null)
    }
  }

  useEffect(() => {
    if (selectedFloor) {
      fetchRoomsByFloor(selectedFloor)
    } else {
      setRooms([])
      setRoomId('')
    }
  }, [selectedFloor])

  async function fetchFloors() {
    try {
      const res = await fetch('/api/floors')
      if (res.ok) {
        const data = await res.json()
        setFloors(data)
      }
    } catch (err) {
      console.error(err)
    }
  }

  async function fetchRoomsByFloor(floorId) {
    try {
      const res = await fetch(`/api/rooms?floorId=${floorId}`)
      if (res.ok) {
        const data = await res.json()
        setRooms(data)
      }
    } catch (err) {
      console.error(err)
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
      console.error(err)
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
      console.error(err)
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
      console.error(err)
    }
  }

  async function handleCreateFloor(e) {
    e.preventDefault()
    if (!floorFormData.floorNumber || !floorFormData.name) {
      setError('Número y nombre de piso son requeridos')
      return
    }

    setCreatingFloor(true)
    try {
      const res = await fetch('/api/floors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          floorNumber: parseInt(floorFormData.floorNumber),
          name: floorFormData.name,
          description: floorFormData.description
        })
      })

      if (res.ok) {
        const newFloor = await res.json()
        setRoomFormData({...roomFormData, floorId: newFloor._id})
        setSelectedFloor(newFloor._id)
        setFloorFormData({ floorNumber: '', name: '', description: '' })
        setShowCreateFloorModal(false)
        await fetchFloors()
        setError('')
      } else {
        const errorData = await res.json()
        setError(errorData.error || 'Error al crear el piso')
      }
    } catch (err) {
      setError('Error de conexión al crear piso')
    } finally {
      setCreatingFloor(false)
    }
  }

  async function handleCreateRoom(e) {
    e.preventDefault()
    if (!roomFormData.floorId) {
      setError('Debes seleccionar un piso primero')
      return
    }
    if (!roomFormData.roomNumber || !roomFormData.name) {
      setError('Número y nombre de habitación son requeridos')
      return
    }

    setCreatingRoom(true)
    try {
      const res = await fetch('/api/rooms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          floorId: roomFormData.floorId,
          roomNumber: roomFormData.roomNumber,
          name: roomFormData.name,
          status: roomFormData.status
        })
      })

      if (res.ok) {
        const newRoom = await res.json()
        setRoomId(newRoom._id)
        setSelectedFloor(roomFormData.floorId)
        setRoomFormData({ roomNumber: '', name: '', status: 'available', floorId: '' })
        setShowCreateRoomModal(false)
        await fetchRoomsByFloor(roomFormData.floorId)
        setError('')
      } else {
        setError('Error al crear la habitación')
      }
    } catch (err) {
      setError('Error de conexión al crear habitación')
    } finally {
      setCreatingRoom(false)
    }
  }

  async function handleCreate(e) {
    e.preventDefault()
    
    // Solo validar título y descripción para notas normales
    if (noteType !== 'room') {
      if (!title.trim()) {
        setError('El título es requerido')
        return
      }
      if (!text.trim()) {
        setError('La descripción es requerida')
        return
      }
    }
    
    if (noteType === 'room' && !roomId) {
      setError('Debes seleccionar una habitación')
      return
    }

    setLoading(true)
    setError('')

    try {
      const totalAmount = calculateTotal()
      const res = await fetch('/api/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          text,
          priority,
          status,
          assignee,
          dueDate: dueDate || null,
          roomId: roomId || null,
          products: selectedProducts,
          laundryServices: selectedLaundry,
          totalAmount
        })
      })

      if (res.status === 409) {
        // Existe una nota en esta habitación
        const data = await res.json()
        setDuplicateNoteData(data)
        setShowDuplicateNoteModal(true)
        setLoading(false)
        return
      }

      if (res.ok) {
        router.push('/')
      } else {
        const errData = await res.json().catch(() => ({}))
        setError(errData.error || 'Error al crear la nota')
      }
    } catch (err) {
      setError('Error de conexión')
    } finally {
      setLoading(false)
    }
  }

  async function handleMergeWithExisting() {
    setMergingNote(true)
    setError('')

    try {
      const totalAmount = calculateTotal()
      const res = await fetch('/api/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          text,
          priority,
          status,
          assignee,
          dueDate: dueDate || null,
          roomId: roomId || null,
          products: selectedProducts,
          laundryServices: selectedLaundry,
          totalAmount,
          mergeWithExisting: true
        })
      })

      if (res.ok) {
        setShowDuplicateNoteModal(false)
        setDuplicateNoteData(null)
        router.push('/')
      } else {
        setError('Error al fusionar notas')
      }
    } catch (err) {
      setError('Error de conexión')
    } finally {
      setMergingNote(false)
    }
  }

  function handleAddProduct() {
    if (!selectedProduct || !productQuantity) {
      setError('Selecciona un producto y cantidad')
      return
    }
    
    const product = products.find(p => p._id === selectedProduct)
    if (!product) return

    const quantity = parseInt(productQuantity)
    if (quantity <= 0) {
      setError('La cantidad debe ser mayor a 0')
      return
    }

    const subtotal = product.price * quantity
    setSelectedProducts([...selectedProducts, {
      productId: product._id,
      productName: product.name,
      categoryName: categories.find(c => c._id === product.categoryId)?.name || '',
      price: product.price,
      quantity,
      subtotal
    }])

    setProductQuantity('')
    setSelectedProduct('')
    setSelectedCategory('')
    setError('')
  }

  function handleRemoveProduct(index) {
    setSelectedProducts(selectedProducts.filter((_, i) => i !== index))
  }

  function handleAddLaundry() {
    if (!selectedLaundryService || !laundryQuantity) {
      setError('Selecciona un servicio y cantidad')
      return
    }

    const service = laundryServices.find(s => s._id === selectedLaundryService)
    if (!service) return

    const quantity = parseInt(laundryQuantity)
    if (quantity <= 0) {
      setError('La cantidad debe ser mayor a 0')
      return
    }

    const subtotal = service.price * quantity
    setSelectedLaundry([...selectedLaundry, {
      serviceId: service._id,
      name: service.name,
      price: service.price,
      quantity,
      subtotal
    }])

    setLaundryQuantity('')
    setSelectedLaundryService('')
    setError('')
  }

  function handleRemoveLaundry(index) {
    setSelectedLaundry(selectedLaundry.filter((_, i) => i !== index))
  }

  function calculateTotal() {
    const productsTotal = selectedProducts.reduce((sum, p) => sum + p.subtotal, 0)
    const laundryTotal = selectedLaundry.reduce((sum, l) => sum + l.subtotal, 0)
    return productsTotal + laundryTotal
  }

  const filteredProducts = selectedCategory 
    ? products.filter(p => p.categoryId === selectedCategory)
    : []

  return (
    <main className="min-h-screen bg-gray-100 flex flex-col">
      <header className="bg-gradient-to-br from-white to-gray-50 shadow-md border-b-2 border-gray-200">
        <div className="px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <FaStickyNote className="text-blue-600" size={32} />
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-800">NoteSystem</h1>
              <p className="text-xs text-gray-500">Sistema de Gestión</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-3 bg-gradient-to-br from-blue-50 to-indigo-50 px-4 py-2 rounded-xl border border-blue-200">
              <FaUser className="text-blue-600" size={18} />
              <div className="leading-tight">
                <div className="text-sm font-semibold text-gray-800">{user?.email?.split('@')[0] || 'Usuario'}</div>
                <div className="text-xs text-gray-500 uppercase hidden sm:block">Admin</div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="flex flex-1 flex-col md:flex-row overflow-hidden">
        <aside className="w-full md:w-72 bg-white border-b md:border-b-0 md:border-r border-gray-200 flex flex-col">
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
                className="w-full text-left px-3 py-2 rounded-md text-sm font-semibold text-gray-800 hover:bg-gray-100 whitespace-nowrap"
              >
                <FaTshirt className="inline mr-2" size={14} /> Lavandería
              </button>
            </div>
          </div>

          {/* Sección inferior del sidebar */}
          <div className="mt-auto p-3 md:p-4 border-t border-gray-200 flex md:block gap-2 overflow-x-auto md:overflow-visible">
            <button
              onClick={() => router.push('/settings')}
              className="w-full text-left px-3 py-2 rounded-md text-sm font-semibold text-gray-800 hover:bg-gray-100 whitespace-nowrap"
            >
              <FaCog className="inline mr-2" size={14} /> Configuración
            </button>
            <button 
              onClick={async () => { await fetch('/api/auth/logout'); window.location.reload() }} 
              className="w-full text-left px-3 py-2 rounded-md text-sm font-semibold text-red-600 hover:bg-red-50 whitespace-nowrap"
            >
              <FaDoorOpen className="inline mr-2" size={14} /> Cerrar Sesión
            </button>
          </div>
        </aside>

        <div className="flex-1 overflow-auto">
          <div className="max-w-4xl mx-auto px-8 py-12">
            <div className="bg-white p-8 rounded-lg shadow-lg">
              <h2 className="text-3xl font-bold mb-8 text-gray-800">Crear Nueva Nota</h2>

              {error && (
                <div className="mb-6 p-5 bg-red-50 border-l-4 border-red-600 rounded-xl text-red-700 shadow-md">
                  {error}
                </div>
              )}

          <form onSubmit={handleCreate} className="space-y-6">
                <div>
                  <label className="text-sm font-semibold text-gray-700 block mb-3">Tipo de Nota</label>
                  <div className="grid grid-cols-2 gap-4">
                    <label className="flex items-center gap-3 p-4 border-2 rounded-lg cursor-pointer transition" 
                      style={{borderColor: noteType === 'normal' ? '#3b82f6' : '#e5e7eb', backgroundColor: noteType === 'normal' ? '#eff6ff' : 'transparent'}}>
                      <input
                        type="radio"
                        name="noteType"
                        value="normal"
                        checked={noteType === 'normal'}
                        onChange={() => {
                          setNoteType('normal')
                          setSelectedFloor('')
                          setRoomId('')
                        }}
                        className="w-4 h-4"
                      />
                      <span className="text-gray-700 font-medium"><FaStickyNote className="inline mr-1" size={14} /> Nota Normal</span>
                    </label>
                    <label className="flex items-center gap-3 p-4 border-2 rounded-lg cursor-pointer transition"
                      style={{borderColor: noteType === 'room' ? '#3b82f6' : '#e5e7eb', backgroundColor: noteType === 'room' ? '#eff6ff' : 'transparent'}}>
                      <input
                        type="radio"
                        name="noteType"
                        value="room"
                        checked={noteType === 'room'}
                        onChange={() => setNoteType('room')}
                        className="w-4 h-4"
                      />
                      <span className="text-gray-700 font-medium"><FaDoorOpen className="inline mr-1" size={14} /> Por Habitación</span>
                    </label>
                  </div>
                </div>

                {noteType === 'room' && (
                  <div className="p-5 bg-blue-50 rounded-xl border border-blue-200 space-y-5 shadow-md">
                    <h3 className="font-bold text-base text-blue-900">Selecciona Piso y Habitación</h3>

                    <div>
                      <label className="text-sm font-bold text-slate-700 block mb-2"><FaBuilding className="inline mr-1" size={14} /> Piso</label>
                      <div className="flex gap-2">
                        <select
                          value={selectedFloor}
                          onChange={e => setSelectedFloor(e.target.value)}
                          className="flex-1 border border-slate-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                        >
                          <option value="">-- Selecciona un piso --</option>
                          {floors.map(floor => (
                            <option key={floor._id} value={floor._id}>
                              Piso {floor.floorNumber} - {floor.name}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => setShowCreateFloorModal(true)}
                          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-lg font-bold transition whitespace-nowrap shadow-md"
                          title="Crear nuevo piso"
                        >
                          <FaPlus className="inline mr-1" size={12} /> Piso
                        </button>
                      </div>
                      {floors.length === 0 && (
                        <p className="text-xs text-red-600 mt-2 font-semibold"><FaTimes className="inline mr-1" size={10} /> No hay pisos creados. Crea uno con el botón "<FaPlus className="inline" size={10} /> Piso".</p>
                      )}
                    </div>

                    {selectedFloor && (
                      <div>
                        <label className="text-sm font-semibold text-gray-700 block mb-2"><FaDoorOpen className="inline mr-1" size={14} /> Habitación</label>
                        <div className="flex gap-2">
                          <select
                            value={roomId}
                            onChange={e => setRoomId(e.target.value)}
                            className="flex-1 border border-gray-300 p-3 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                          >
                            <option value="">-- Selecciona una habitación --</option>
                            {rooms.map(room => (
                              <option key={room._id} value={room._id}>
                                Hab. {room.roomNumber} - {room.name}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={() => {
                              setRoomFormData({...roomFormData, floorId: selectedFloor})
                              setShowCreateRoomModal(true)
                            }}
                            className="bg-green-600 hover:bg-green-700 text-white px-4 py-3 rounded font-semibold transition whitespace-nowrap"
                            title="Crear nueva habitación rápidamente"
                          >
                            <FaPlus className="inline mr-1" size={12} /> Crear
                          </button>
                        </div>
                        {rooms.length === 0 && (
                          <p className="text-xs text-amber-600 mt-2"><FaExclamationTriangle className="inline mr-1" size={10} /> No hay habitaciones en este piso. Crea una con el botón "<FaPlus className="inline" size={10} /> Crear".</p>
                        )}
                      </div>
                    )}
                  </div>
                )}

                <div>
                  <label className="text-sm font-semibold text-gray-700 block mb-2">
                    Título {noteType === 'room' ? <span className="text-gray-500 font-normal">(opcional)</span> : '*'}
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    placeholder="Escribe un título para tu nota..."
                    className="border border-gray-300 p-4 w-full rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-base"
                    maxLength={100}
                  />
                  <p className="text-xs text-gray-500 mt-1">{title.length}/100 caracteres</p>
                </div>

                <div>
                  <label className="text-sm font-semibold text-gray-700 block mb-2">
                    Descripción {noteType === 'room' ? <span className="text-gray-500 font-normal">(opcional)</span> : '*'}
                  </label>
                  <textarea
                    value={text}
                    onChange={e => setText(e.target.value)}
                    placeholder="Escribe la descripción de tu nota..."
                    className="border border-gray-300 p-4 w-full rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-base resize-none h-24"
                    maxLength={500}
                  />
                  <p className="text-xs text-gray-500 mt-1">{text.length}/500 caracteres</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-semibold text-gray-700 block mb-2">Prioridad</label>
                    <select
                      value={priority}
                      onChange={e => setPriority(e.target.value)}
                      className="border border-gray-300 p-3 w-full rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                    >
                      <option value="low">Baja</option>
                      <option value="normal">Normal</option>
                      <option value="high">Alta</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-gray-700 block mb-2">Estado</label>
                    <select
                      value={status}
                      onChange={e => setStatus(e.target.value)}
                      className="border border-gray-300 p-3 w-full rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                    >
                      <option value="pendiente">Pendiente</option>
                      <option value="en_proceso">En Proceso</option>
                      <option value="resuelta">Resuelta</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-semibold text-gray-700 block mb-2">Responsable</label>
                    <input
                      type="text"
                      value={assignee}
                      onChange={e => setAssignee(e.target.value)}
                      placeholder="Ej: Recepción, Camila..."
                      className="border border-gray-300 p-3 w-full rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      maxLength={60}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-gray-700 block mb-2">Fecha de Vencimiento</label>
                    <input
                      type="date"
                      value={dueDate}
                      onChange={e => setDueDate(e.target.value)}
                      className="border border-gray-300 p-3 w-full rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                {/* Products Section */}
                <div className="border-t pt-6">
                  <h3 className="text-xl font-bold text-slate-800 mb-5"><FaShoppingBag className="inline mr-2" size={18} /> Agregar Productos</h3>

                  {categories.length === 0 ? (
                    <p className="text-sm text-slate-500 mb-4">No hay categorías disponibles</p>
                  ) : (
                    <div className="space-y-4 mb-4 p-5 bg-blue-50 border border-blue-200 rounded-xl shadow-md">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-sm font-bold text-slate-700 mb-2">Categoría</label>
                          <select
                            value={selectedCategory}
                            onChange={e => {
                              setSelectedCategory(e.target.value)
                              setSelectedProduct('')
                              setProductQuantity('')
                            }}
                            className="w-full border border-slate-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                          >
                            <option value="">-- Categoría --</option>
                            {categories.map(cat => (
                              <option key={cat._id} value={cat._id}>{cat.name}</option>
                            ))}
                          </select>
                        </div>

                        {selectedCategory && (
                          <>
                            <div>
                              <label className="block text-sm font-bold text-slate-700 mb-2">Producto</label>
                              <select
                                value={selectedProduct}
                                onChange={e => setSelectedProduct(e.target.value)}
                                className="w-full border border-slate-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                              >
                                <option value="">-- Producto --</option>
                                {filteredProducts.map(prod => (
                                  <option key={prod._id} value={prod._id}>
                                    {prod.name} - ${prod.price.toLocaleString()}
                                  </option>
                                ))}
                              </select>
                            </div>

                            <div>
                              <label className="block text-sm font-bold text-slate-700 mb-2">Cantidad</label>
                              <input
                                type="number"
                                min="1"
                                value={productQuantity}
                                onChange={e => setProductQuantity(e.target.value)}
                                placeholder="Cantidad"
                                className="w-full border border-slate-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                              />
                            </div>
                          </>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={handleAddProduct}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-bold transition shadow-md"
                      >
                        <FaPlus className="inline mr-2" size={12} /> Agregar Producto
                      </button>
                    </div>
                  )}

                  {selectedProducts.length > 0 && (
                    <div className="space-y-3 mt-4">
                      <h4 className="text-sm font-bold text-slate-700">Productos agregados:</h4>
                      {selectedProducts.map((item, idx) => (
                        <div key={idx} className="flex justify-between items-center bg-slate-50 p-4 rounded-xl border border-slate-200 shadow-sm">
                          <div>
                            <p className="font-bold text-slate-800">{item.productName}</p>
                            <p className="text-xs text-slate-600">{item.categoryName}</p>
                            <p className="text-sm text-slate-700 mt-1">
                              ${item.price.toLocaleString()} × {item.quantity} = <strong>${item.subtotal.toLocaleString()}</strong>
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveProduct(idx)}
                            className="text-red-600 hover:text-red-800 font-bold text-xl px-3"
                          >
                            <FaTimes size={14} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Laundry Section */}
                <div className="border-t pt-6">
                  <h3 className="text-xl font-bold text-slate-800 mb-5"><FaTshirt className="inline mr-2" size={18} /> Agregar Lavandería</h3>

                  <div className="space-y-4 mb-4 p-5 bg-slate-50 border border-slate-200 rounded-xl shadow-md">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Servicio</label>
                        <select
                          value={selectedLaundryService}
                          onChange={e => setSelectedLaundryService(e.target.value)}
                          className="w-full border border-slate-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                        >
                          <option value="">-- Servicio --</option>
                          {laundryServices.map(service => (
                            <option key={service._id} value={service._id}>
                              {service.name} - ${service.price.toLocaleString()}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Cantidad</label>
                        <input
                          type="number"
                          min="1"
                          value={laundryQuantity}
                          onChange={e => setLaundryQuantity(e.target.value)}
                          placeholder="Cantidad"
                          className="w-full border border-slate-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleAddLaundry}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-bold transition shadow-md"
                    >
                      <FaPlus className="inline mr-2" size={12} /> Agregar Servicio
                    </button>
                  </div>

                  {selectedLaundry.length > 0 && (
                    <div className="space-y-3 mt-4">
                      <h4 className="text-sm font-bold text-slate-700">Servicios agregados:</h4>
                      {selectedLaundry.map((item, idx) => (
                        <div key={idx} className="flex justify-between items-center bg-slate-50 p-4 rounded-xl border border-slate-200 shadow-sm">
                          <div>
                            <p className="font-bold text-slate-800">{item.name}</p>
                            <p className="text-sm text-slate-700 mt-1">
                              ${item.price.toLocaleString()} × {item.quantity} = <strong>${item.subtotal.toLocaleString()}</strong>
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveLaundry(idx)}
                            className="text-red-600 hover:text-red-800 font-bold text-xl px-3"
                          >
                            <FaTimes size={14} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Total */}
                {(selectedProducts.length > 0 || selectedLaundry.length > 0) && (
                  <div className="bg-emerald-50 border-2 border-emerald-500 rounded-2xl p-6 shadow-lg">
                    <div className="flex items-center justify-between">
                      <h3 className="text-2xl font-bold text-slate-800">Total:</h3>
                      <p className="text-4xl font-bold text-emerald-700">$ {calculateTotal().toLocaleString()}</p>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-6 rounded-xl transition disabled:opacity-50 shadow-lg text-lg"
                >
                  {loading ? 'Creando...' : 'Crear Nota'}
                </button>
              </form>
            </div>
          </div>

      {/* Modal Crear Piso */}
      {showCreateFloorModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[60]">
          <div className="bg-white p-6 rounded-lg shadow-2xl w-full max-w-md">
            <h3 className="text-2xl font-bold mb-4 text-gray-800"><FaBuilding className="inline mr-1" size={16} /> Crear Piso Nuevo</h3>
            
            <form onSubmit={handleCreateFloor} className="space-y-4">
              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-1">Número de Piso *</label>
                <input 
                  type="number"
                  value={floorFormData.floorNumber}
                  onChange={e => setFloorFormData({...floorFormData, floorNumber: e.target.value})}
                  placeholder="Ej: 1, 2, 3..."
                  className="border border-gray-300 p-3 w-full rounded focus:outline-none focus:ring-2 focus:ring-purple-500"
                  autoFocus
                  min="0"
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-1">Nombre del Piso *</label>
                <input 
                  type="text"
                  value={floorFormData.name}
                  onChange={e => setFloorFormData({...floorFormData, name: e.target.value})}
                  placeholder="Ej: Planta Baja, Primer Piso..."
                  className="border border-gray-300 p-3 w-full rounded focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-1">Descripción (Opcional)</label>
                <textarea 
                  value={floorFormData.description}
                  onChange={e => setFloorFormData({...floorFormData, description: e.target.value})}
                  placeholder="Agrega detalles sobre este piso..."
                  className="border border-gray-300 p-3 w-full rounded focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none h-20"
                />
              </div>

              <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-200">
                <button 
                  type="button"
                  onClick={() => {
                    setShowCreateFloorModal(false)
                    setFloorFormData({ floorNumber: '', name: '', description: '' })
                  }}
                  className="px-4 py-2 text-gray-700 bg-gray-200 rounded hover:bg-gray-300 font-semibold transition"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  disabled={creatingFloor}
                  className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 font-semibold transition disabled:opacity-50"
                >
                  {creatingFloor ? 'Creando...' : 'Crear Piso'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Crear Habitación */}
      {showCreateRoomModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[65]">
          <div className="bg-white p-6 rounded-lg shadow-2xl w-full max-w-md">
            <h3 className="text-2xl font-bold mb-4 text-gray-800"><FaDoorOpen className="inline mr-1" size={16} /> Crear Nueva Habitación</h3>

            <form onSubmit={handleCreateRoom} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-semibold text-gray-700 block mb-1">Número *</label>
                  <input
                    type="number"
                    value={roomFormData.roomNumber}
                    onChange={e => setRoomFormData({...roomFormData, roomNumber: e.target.value})}
                    placeholder="Ej: 101"
                    className="border border-gray-300 p-3 w-full rounded focus:outline-none focus:ring-2 focus:ring-green-500"
                    autoFocus
                    min="1"
                  />
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-700 block mb-1">Nombre *</label>
                  <input
                    type="text"
                    value={roomFormData.name}
                    onChange={e => setRoomFormData({...roomFormData, name: e.target.value})}
                    placeholder="Ej: Habitación Doble"
                    className="border border-gray-300 p-3 w-full rounded focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-1">Estado</label>
                <select
                  value={roomFormData.status}
                  onChange={e => setRoomFormData({...roomFormData, status: e.target.value})}
                  className="border border-gray-300 p-3 w-full rounded focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  <option value="available">Disponible</option>
                  <option value="occupied">Ocupada</option>
                  <option value="cleaning">Limpieza</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateRoomModal(false)
                    setRoomFormData({ roomNumber: '', name: '', status: 'available', floorId: selectedFloor })
                  }}
                  className="px-4 py-2 text-gray-700 bg-gray-200 rounded hover:bg-gray-300 font-semibold transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={creatingRoom}
                  className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 font-semibold transition disabled:opacity-50"
                >
                  {creatingRoom ? 'Creando...' : 'Crear Habitación'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Nota Duplicada - Confirmar Fusión */}
      {showDuplicateNoteModal && duplicateNoteData && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[70]">
          <div className="bg-white p-8 rounded-lg shadow-2xl w-full max-w-md">
            <div className="text-center mb-4">
              <div className="mb-3 flex justify-center">
                <FaExclamationTriangle className="text-yellow-500" size={36} />
              </div>
              <h3 className="text-2xl font-bold text-gray-800">Nota Existente</h3>
            </div>
            
            <p className="text-gray-700 mb-4 text-center">
              Ya existe una nota en esta habitación. ¿Deseas agregar estos productos y servicios a la nota existente?
            </p>

            {duplicateNoteData.existingNote && (
              <div className="bg-blue-50 p-4 rounded-lg mb-6 text-sm text-gray-700 border border-blue-200 space-y-3">
                <p className="font-semibold mb-2"><FaListAlt className="inline mr-1" size={12} /> Desglose de Totales:</p>
                
                <div className="flex justify-between items-center">
                  <span>Total Actual:</span>
                  <span className="font-semibold">${duplicateNoteData.existingNote.totalAmount?.toLocaleString() || '0'}</span>
                </div>

                <div className="border-t border-blue-200"></div>

                <div className="flex justify-between items-center text-orange-700">
                  <span>+ Nueva Nota:</span>
                  <span className="font-semibold">${calculateTotal().toLocaleString()}</span>
                </div>

                <div className="border-t-2 border-blue-300 pt-3 mt-3 flex justify-between items-center bg-blue-100 p-2 rounded">
                  <span className="font-bold text-blue-900">= Nuevo Total:</span>
                  <span className="text-lg font-bold text-blue-900">${(duplicateNoteData.existingNote.totalAmount + calculateTotal()).toLocaleString()}</span>
                </div>
              </div>
            )}

            <div className="flex justify-end gap-3 mt-6">
              <button 
                type="button"
                onClick={() => {
                  setShowDuplicateNoteModal(false)
                  setDuplicateNoteData(null)
                }}
                className="px-6 py-2 text-gray-700 bg-gray-200 rounded hover:bg-gray-300 font-semibold transition"
              >
                Cancelar
              </button>
              <button 
                type="button"
                onClick={handleMergeWithExisting}
                disabled={mergingNote}
                className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 font-semibold transition disabled:opacity-50"
              >
                {mergingNote ? 'Fusionando...' : 'Sí, Agregar'}
              </button>
            </div>
          </div>
        </div>
      )}
        </div>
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
      }
    }
  }
  return { props: {} }
}
