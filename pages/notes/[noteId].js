import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import cookie from 'cookie'
import { FaStickyNote, FaUser, FaCog, FaDoorOpen, FaBuilding, FaShoppingBag, FaTshirt, FaTimes, FaEdit, FaPlus, FaSave } from 'react-icons/fa'

export default function NoteDetail() {
  const router = useRouter()
  const { noteId } = router.query

  const [note, setNote] = useState(null)
  const [user, setUser] = useState(null)
  const [logoUrl, setLogoUrl] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [isEditing, setIsEditing] = useState(false)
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

  useEffect(() => {
    if (!noteId) return
    fetchMe()
    fetchNote()
    fetchCategories()
    fetchProducts()
    fetchLaundryServices()
  }, [noteId])

  async function fetchMe() {
    try {
      const res = await fetch('/api/auth/me')
      if (res.ok) {
        const data = await res.json()
        setUser(data.user)
        setLogoUrl(data.user.logoUrl || null)
      }
    } catch (err) {
      setUser(null)
    }
  }

  async function fetchNote() {
    try {
      const res = await fetch(`/api/notes/${noteId}`)
      if (res.ok) {
        const data = await res.json()
        setNote(data)
        setSelectedProducts(data.products || [])
        setSelectedLaundry(data.laundryServices || [])
      } else {
        setError('Nota no encontrada')
      }
    } catch (err) {
      setError('Error al cargar la nota')
    } finally {
      setLoading(false)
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

  async function handleSaveChanges() {
    try {
      const totalAmount = calculateTotal()
      const res = await fetch(`/api/notes/${noteId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          products: selectedProducts,
          laundryServices: selectedLaundry,
          totalAmount
        })
      })

      if (res.ok) {
        setIsEditing(false)
        fetchNote()
        setError('')
      } else {
        setError('Error al guardar cambios')
      }
    } catch (err) {
      setError('Error de conexión')
    }
  }

  const filteredProducts = selectedCategory
    ? products.filter(p => p.categoryId === selectedCategory)
    : products

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-100 flex items-center justify-center">
        <p className="text-gray-600 text-lg">Cargando...</p>
      </main>
    )
  }

  if (!note) {
    return (
      <main className="min-h-screen bg-gray-100 flex items-center justify-center">
        <p className="text-red-600 text-lg">Nota no encontrada</p>
      </main>
    )
  }

  return (
    <main className="h-screen bg-gray-100 flex flex-col overflow-hidden">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="px-3 md:px-6 py-3 md:py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-md border border-gray-300 bg-white flex items-center justify-center overflow-hidden flex-shrink-0">
              {logoUrl ? (
                <img src={logoUrl} alt="Logo" className="w-full h-full object-contain" onError={(e) => e.target.style.display = 'none'} />
              ) : (
                <FaStickyNote className="text-lg text-blue-600" />
              )}
            </div>
            <h1 className="text-xl md:text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">NoteSystem</h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="bg-blue-100 w-9 h-9 rounded-full flex items-center justify-center">
              <FaUser className="text-sm text-blue-600" />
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
              <button onClick={() => router.push('/')} className="w-full text-left px-3 py-2 rounded-md text-sm font-semibold text-gray-800 hover:bg-gray-100 whitespace-nowrap flex items-center gap-2"><FaStickyNote /> Panel Principal</button>
              <button onClick={() => router.push('/manage-floors')} className="w-full text-left px-3 py-2 rounded-md text-sm font-semibold text-gray-800 hover:bg-gray-100 whitespace-nowrap flex items-center gap-2"><FaBuilding className="inline mr-2" size={14} /> Pisos y Habitaciones</button>
              <button onClick={() => router.push('/manage-products')} className="w-full text-left px-3 py-2 rounded-md text-sm font-semibold text-gray-800 hover:bg-gray-100 whitespace-nowrap flex items-center gap-2"><FaShoppingBag className="inline mr-2" size={14} /> Productos</button>
              <button onClick={() => router.push('/manage-laundry')} className="w-full text-left px-3 py-2 rounded-md text-sm font-semibold text-gray-800 hover:bg-gray-100 whitespace-nowrap flex items-center gap-2"><FaTshirt className="inline mr-2" size={14} /> Lavandería</button>
              <button className="w-full text-left px-3 py-2 rounded-md text-sm font-semibold bg-gray-100 text-gray-900 whitespace-nowrap flex items-center gap-2"><FaStickyNote /> Ver Nota</button>
            </div>
          </div>

          <div className="mt-auto p-3 md:p-4 border-t border-gray-200 flex md:block gap-2 overflow-x-auto md:overflow-visible">
            <button onClick={() => router.push('/settings')} className="w-full text-left px-3 py-2 rounded-md text-sm font-semibold text-gray-800 hover:bg-gray-100 whitespace-nowrap flex items-center gap-2"><FaCog /> Configuración</button>
            <button onClick={async () => { await fetch('/api/auth/logout'); window.location.reload() }} className="w-full text-left px-3 py-2 rounded-md text-sm font-semibold text-red-600 hover:bg-red-50 whitespace-nowrap flex items-center gap-2"><FaDoorOpen /> Cerrar Sesión</button>
          </div>
        </aside>

        <div className="flex-1 min-h-0 overflow-auto">
          <div className="p-3 md:p-8">
            <div className="max-w-7xl mx-auto">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl md:text-3xl font-bold text-gray-800 flex items-center gap-2"><FaStickyNote /> Detalle de Nota</h2>
                <button onClick={() => router.push('/')} className="text-sm font-semibold text-gray-700 hover:text-blue-600 transition bg-gray-100 px-4 py-2 rounded-lg">← Volver</button>
              </div>

              {error && (
                <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">{error}</div>
              )}

              <div className="bg-white rounded-lg shadow-lg p-8 mb-6">
                <div className="flex items-start justify-between mb-6">
                  <div>
                    <h2 className="text-3xl font-bold text-gray-800 mb-2">{note.title}</h2>
                    <p className="text-gray-600">{note.text}</p>
                    {note.roomId && note.roomDetails && (
                      <p className="text-sm text-blue-600 mt-2 flex items-center gap-2"><FaBuilding className="inline mr-2" size={14} /> {note.roomDetails.floorName} - <FaDoorOpen className="inline" /> {note.roomDetails.roomName}</p>
                    )}
                  </div>
                  <button
                    onClick={() => setIsEditing(!isEditing)}
                    className={`px-4 py-2 rounded font-semibold transition flex items-center gap-2 ${isEditing ? 'bg-gray-300 text-gray-700 hover:bg-gray-400' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
                  >
                    {isEditing ? <><FaTimes /> Cancelar</> : <><FaEdit /> Editar Productos/Servicios</>}
                  </button>
                </div>

                <div className="bg-green-50 border-2 border-green-500 rounded-lg p-6 mb-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-2xl font-bold text-gray-800">Total a Pagar:</h3>
                    <p className="text-4xl font-bold text-green-600">$ {calculateTotal().toLocaleString()}</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-lg shadow-lg p-6">
                  <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2"><FaShoppingBag className="inline mr-2" size={14} /> Productos</h3>

                  {isEditing && (
                    <div className="mb-6 p-4 bg-orange-50 border border-orange-200 rounded-lg space-y-3">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Categoría</label>
                        <select
                          value={selectedCategory}
                          onChange={e => {
                            setSelectedCategory(e.target.value)
                            setSelectedProduct('')
                          }}
                          className="w-full border border-gray-300 p-2 rounded focus:outline-none focus:ring-2 focus:ring-orange-500"
                        >
                          <option value="">-- Selecciona categoría --</option>
                          {categories.map(cat => (
                            <option key={cat._id} value={cat._id}>{cat.name}</option>
                          ))}
                        </select>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">Producto</label>
                          <select
                            value={selectedProduct}
                            onChange={e => setSelectedProduct(e.target.value)}
                            className="w-full border border-gray-300 p-2 rounded focus:outline-none focus:ring-2 focus:ring-orange-500"
                            disabled={!selectedCategory}
                          >
                            <option value="">-- Selecciona --</option>
                            {filteredProducts.map(prod => (
                              <option key={prod._id} value={prod._id}>{prod.name} - ${prod.price.toLocaleString()}</option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">Cantidad</label>
                          <input
                            type="number"
                            min="1"
                            value={productQuantity}
                            onChange={e => setProductQuantity(e.target.value)}
                            className="w-full border border-gray-300 p-2 rounded focus:outline-none focus:ring-2 focus:ring-orange-500"
                            placeholder="1"
                          />
                        </div>
                      </div>

                      <button onClick={handleAddProduct} className="w-full px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 font-semibold transition flex items-center justify-center gap-2"><FaPlus /> Agregar Producto</button>
                    </div>
                  )}

                  {selectedProducts.length === 0 ? (
                    <p className="text-gray-500 text-center py-8">No hay productos agregados</p>
                  ) : (
                    <div className="space-y-3">
                      {selectedProducts.map((prod, index) => (
                        <div key={index} className="border border-gray-200 rounded-lg p-4 flex items-center justify-between">
                          <div>
                            <p className="font-semibold text-gray-800">{prod.productName}</p>
                            <p className="text-xs text-gray-500">{prod.categoryName}</p>
                            <p className="text-sm text-gray-600 mt-1">${prod.price.toLocaleString()} × {prod.quantity} = <strong>${prod.subtotal.toLocaleString()}</strong></p>
                          </div>
                          {isEditing && (
                            <button onClick={() => handleRemoveProduct(index)} className="px-3 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700 font-semibold"><FaTimes /></button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-white rounded-lg shadow-lg p-6">
                  <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2"><FaTshirt className="inline mr-2" size={14} /> Servicios de Lavandería</h3>

                  {isEditing && (
                    <div className="mb-6 p-4 bg-purple-50 border border-purple-200 rounded-lg space-y-3">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">Servicio</label>
                          <select
                            value={selectedLaundryService}
                            onChange={e => setSelectedLaundryService(e.target.value)}
                            className="w-full border border-gray-300 p-2 rounded focus:outline-none focus:ring-2 focus:ring-purple-500"
                          >
                            <option value="">-- Selecciona --</option>
                            {laundryServices.map(service => (
                              <option key={service._id} value={service._id}>{service.name} - ${service.price.toLocaleString()}</option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">Cantidad</label>
                          <input
                            type="number"
                            min="1"
                            value={laundryQuantity}
                            onChange={e => setLaundryQuantity(e.target.value)}
                            className="w-full border border-gray-300 p-2 rounded focus:outline-none focus:ring-2 focus:ring-purple-500"
                            placeholder="1"
                          />
                        </div>
                      </div>

                      <button onClick={handleAddLaundry} className="w-full px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 font-semibold transition flex items-center justify-center gap-2"><FaPlus /> Agregar Servicio</button>
                    </div>
                  )}

                  {selectedLaundry.length === 0 ? (
                    <p className="text-gray-500 text-center py-8">No hay servicios agregados</p>
                  ) : (
                    <div className="space-y-3">
                      {selectedLaundry.map((serv, index) => (
                        <div key={index} className="border border-gray-200 rounded-lg p-4 flex items-center justify-between">
                          <div>
                            <p className="font-semibold text-gray-800">{serv.name}</p>
                            <p className="text-sm text-gray-600 mt-1">${serv.price.toLocaleString()} × {serv.quantity} = <strong>${serv.subtotal.toLocaleString()}</strong></p>
                          </div>
                          {isEditing && (
                            <button onClick={() => handleRemoveLaundry(index)} className="px-3 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700 font-semibold"><FaTimes /></button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {isEditing && (
                <div className="mt-6 flex justify-end">
                  <button onClick={handleSaveChanges} className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold transition text-lg flex items-center gap-2"><FaSave /> Guardar Cambios</button>
                </div>
              )}
            </div>
          </div>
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
  const { verifyToken } = require('../../lib/auth')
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
