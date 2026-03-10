import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import cookie from 'cookie'
import { FaStickyNote, FaUser, FaFileAlt, FaCog, FaDoorOpen, FaPlus, FaEdit, FaTrash, FaBox, FaEye, FaBuilding, FaShoppingBag, FaTshirt, FaExclamationTriangle, FaCheckCircle } from 'react-icons/fa'
import useConfirmDialog from '../lib/useConfirmDialog'

export default function ManageProducts() {
  const router = useRouter()
  const { confirmAction, confirmDialog } = useConfirmDialog()
  const [user, setUser] = useState(null)
  const [logoUrl, setLogoUrl] = useState(null)
  const [categories, setCategories] = useState([])
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [hotelName, setHotelName] = useState('')
  
  // Category form states
  const [showCategoryForm, setShowCategoryForm] = useState(false)
  const [categoryFormData, setCategoryFormData] = useState({ name: '', description: '' })
  const [editingCategory, setEditingCategory] = useState(null)
  
  // Product form states
  const [showProductForm, setShowProductForm] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState('')
  const [productFormData, setProductFormData] = useState({ name: '', description: '', price: '' })
  const [editingProduct, setEditingProduct] = useState(null)
  
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    fetchMe()
    fetchCategories()
    fetchProducts()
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

  async function fetchCategories() {
    try {
      const res = await fetch('/api/product-categories')
      if (res.ok) {
        const data = await res.json()
        setCategories(data)
      }
    } finally {
      setLoading(false)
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

  // Category handlers
  async function handleCategorySubmit(e) {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!categoryFormData.name) {
      setError('El nombre es requerido')
      return
    }

    try {
      const method = editingCategory ? 'PUT' : 'POST'
      const body = editingCategory ? { ...categoryFormData, _id: editingCategory } : categoryFormData

      const res = await fetch('/api/product-categories', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      })

      if (res.ok) {
        setSuccess(editingCategory ? 'Categoría actualizada' : 'Categoría creada')
        setCategoryFormData({ name: '', description: '' })
        setEditingCategory(null)
        setShowCategoryForm(false)
        setTimeout(() => fetchCategories(), 500)
      } else {
        const err = await res.json()
        setError(err.error || 'Error al guardar')
      }
    } catch (err) {
      setError('Error de conexión')
    }
  }

  async function deleteCategoryHandler(id) {
    const confirmed = await confirmAction({
      title: 'Eliminar categoria',
      message: 'Se eliminara la categoria y todos los productos que contiene.',
      confirmText: 'Eliminar categoria',
      cancelText: 'Cancelar',
      tone: 'danger'
    })
    if (!confirmed) return

    try {
      const res = await fetch('/api/product-categories', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ _id: id })
      })

      if (res.ok) {
        setSuccess('Categoría eliminada')
        fetchCategories()
        fetchProducts()
      } else {
        setError('Error al eliminar')
      }
    } catch (err) {
      setError('Error de conexión')
    }
  }

  function startEditCategory(category) {
    setEditingCategory(category._id)
    setCategoryFormData({
      name: category.name,
      description: category.description
    })
    setShowCategoryForm(true)
  }

  // Product handlers
  async function handleProductSubmit(e) {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!selectedCategory || !productFormData.name || !productFormData.price) {
      setError('Categoría, nombre y precio son requeridos')
      return
    }

    try {
      const method = editingProduct ? 'PUT' : 'POST'
      const body = editingProduct 
        ? { ...productFormData, _id: editingProduct, categoryId: selectedCategory }
        : { ...productFormData, categoryId: selectedCategory, price: parseFloat(productFormData.price) }

      const res = await fetch('/api/products', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      })

      if (res.ok) {
        setSuccess(editingProduct ? 'Producto actualizado' : 'Producto creado')
        setProductFormData({ name: '', description: '', price: '' })
        setEditingProduct(null)
        setShowProductForm(false)
        setTimeout(() => fetchProducts(), 500)
      } else {
        const err = await res.json()
        setError(err.error || 'Error al guardar')
      }
    } catch (err) {
      setError('Error de conexión')
    }
  }

  async function deleteProductHandler(id) {
    const confirmed = await confirmAction({
      title: 'Eliminar producto',
      message: 'El producto seleccionado sera eliminado de forma permanente.',
      confirmText: 'Eliminar producto',
      cancelText: 'Cancelar',
      tone: 'danger'
    })
    if (!confirmed) return

    try {
      const res = await fetch('/api/products', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ _id: id })
      })

      if (res.ok) {
        setSuccess('Producto eliminado')
        fetchProducts()
      } else {
        setError('Error al eliminar')
      }
    } catch (err) {
      setError('Error de conexión')
    }
  }

  function startEditProduct(product) {
    setEditingProduct(product._id)
    setSelectedCategory(product.categoryId)
    setProductFormData({
      name: product.name,
      description: product.description,
      price: product.price.toString()
    })
    setShowProductForm(true)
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
              <span className="text-sm"><FaUser /></span>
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
                className="w-full text-left px-3 py-3 rounded-md text-sm font-semibold text-gray-800 hover:bg-gray-100 whitespace-nowrap"
              >
                <FaBuilding className="inline mr-2" size={16} /> Pisos y Habitaciones
              </button>
              <button
                onClick={() => router.push('/manage-products')}
                className="w-full text-left px-3 py-3 rounded-md text-sm font-semibold bg-gray-100 text-gray-900 whitespace-nowrap"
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
                    <FaBox className="inline" size={32} /> Gestión de Productos
                  </h2>
                  <p className="text-base text-slate-600 mt-2">Administra categorías y productos del hotel</p>
                </div>
                <div className="flex gap-4">
                  <div className="bg-gradient-to-br from-blue-600 to-blue-700 text-white px-7 py-4 rounded-2xl shadow-xl">
                    <div className="text-xs font-semibold uppercase tracking-wider mb-2 text-blue-200">Categorías</div>
                    <div className="text-4xl font-bold">{categories.length}</div>
                  </div>
                  <div className="bg-gradient-to-br from-slate-700 to-slate-800 text-white px-7 py-4 rounded-2xl shadow-xl">
                    <div className="text-xs font-semibold uppercase tracking-wider mb-2 text-slate-300">Productos</div>
                    <div className="text-4xl font-bold">{products.length}</div>
                  </div>
                </div>
              </div>

              {error && (
                <div className="mb-6 p-5 bg-red-50 border-l-4 border-red-600 text-red-700 rounded-xl shadow-lg flex items-center gap-3">
                  <span className="text-2xl"><FaExclamationTriangle /></span>
                  <span className="font-bold text-base">{error}</span>
                </div>
              )}
              {success && (
                <div className="mb-6 p-5 bg-emerald-50 border-l-4 border-emerald-600 text-emerald-700 rounded-xl shadow-lg flex items-center gap-3">
                  <span className="text-2xl"><FaCheckCircle /></span>
                  <span className="font-bold text-base">{success}</span>
                </div>
              )}

              {loading ? (
                <div className="text-center p-8">Cargando...</div>
              ) : (
                <div className="space-y-10">
                  {/* Section Categorías */}
                  <div>
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-2xl md:text-3xl font-bold text-gray-800 flex items-center gap-3">
                        Categorías de Productos
                      </h3>
                    </div>

                    {!showCategoryForm ? (
                      <button
                        onClick={() => {
                          setShowCategoryForm(true)
                          setEditingCategory(null)
                          setCategoryFormData({ name: '', description: '' })
                        }}
                        className="mb-8 px-8 py-4 bg-gradient-to-br from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-2xl font-bold transition shadow-xl hover:shadow-2xl text-lg"
                      >
                      <FaPlus className="inline mr-2" size={16} /> Nueva Categoría
                    </button>
                  ) : (
                    <div className="mb-6 bg-gradient-to-br from-white to-blue-50 p-8 rounded-2xl shadow-xl border-2 border-blue-200">
                      <h2 className="text-2xl font-bold mb-6 text-slate-800">{editingCategory ? <><FaEdit className="inline mr-2" size={20} /> Editar Categoría</> : <><FaPlus className="inline mr-2" size={20} /> Crear Nueva Categoría</>}</h2>
                      <form onSubmit={handleCategorySubmit} className="space-y-4">
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">Nombre *</label>
                          <input
                            type="text"
                            value={categoryFormData.name}
                            onChange={e => setCategoryFormData({ ...categoryFormData, name: e.target.value })}
                            className="w-full border border-gray-300 p-3 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="Ej: Bebidas, Mecatos..."
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">Descripción</label>
                          <textarea
                            value={categoryFormData.description}
                            onChange={e => setCategoryFormData({ ...categoryFormData, description: e.target.value })}
                            className="w-full border border-gray-300 p-3 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none h-20"
                            placeholder="Descripción opcional..."
                          />
                        </div>
                        <div className="flex gap-3">
                          <button
                            type="submit"
                            className="flex-1 px-6 py-3 bg-gradient-to-br from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl font-bold transition shadow-md"
                          >
                            {editingCategory ? 'Actualizar' : 'Crear'} Categoría
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setShowCategoryForm(false)
                              setEditingCategory(null)
                            }}
                            className="flex-1 px-6 py-3 bg-slate-200 text-slate-700 hover:bg-slate-300 rounded-xl font-bold transition shadow-md"
                          >
                            Cancelar
                          </button>
                        </div>
                      </form>
                    </div>
                  )}

                  {categories.length === 0 ? (
                    <div className="text-center p-12 bg-white rounded-lg shadow-md">
                      <div className="text-6xl mb-4 flex justify-center text-gray-400">
                        <FaBox size={64} />
                      </div>
                      <p className="text-gray-600 mb-4 text-lg font-semibold">No hay categorías creadas aún</p>
                      <p className="text-gray-500 text-sm">Crea tu primera categoría para empezar</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                      {categories.map((cat, idx) => (
                        <div key={cat._id} className="bg-gradient-to-br from-white to-blue-50 p-6 rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 border-2 border-blue-100 hover:border-blue-300">
                          <div className="flex items-start justify-between mb-4">
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center text-white text-xl font-bold shadow-md">
                                {idx + 1}
                              </div>
                              <div>
                                <h3 className="text-xl font-bold text-gray-800">{cat.name}</h3>
                                <p className="text-sm text-blue-600 font-semibold">Categoría {idx + 1}</p>
                              </div>
                            </div>
                          </div>

                          <div className="min-h-[60px] mb-4">
                            {cat.description ? (
                              <p className="text-sm text-gray-600 leading-relaxed">{cat.description}</p>
                            ) : (
                              <p className="text-sm text-gray-400 italic">Sin descripción</p>
                            )}
                          </div>

                          <div className="mb-4 p-3 bg-white rounded-lg border border-blue-200">
                            <div className="flex items-center gap-2 text-sm">
                              <FaBox className="text-gray-600" size={14} />
                              <span className="text-gray-600">Productos:</span>
                              <span className="font-bold text-blue-600">{products.filter(p => p.categoryId === cat._id).length}</span>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-2 pt-4 border-t border-blue-100">
                            <button
                              onClick={() => router.push(`/products/${cat._id}`)}
                              className="px-3 py-2.5 bg-gradient-to-br from-blue-600 to-blue-700 text-white text-sm rounded-lg hover:from-blue-700 hover:to-blue-800 font-bold shadow-md hover:shadow-lg transition-all"
                            >
                              <FaEye className="inline mr-1" size={12} /> Ver
                            </button>
                            <button
                              onClick={() => {
                                setSelectedCategory(cat._id)
                                setShowProductForm(true)
                                setEditingProduct(null)
                                setProductFormData({ name: '', description: '', price: '' })
                              }}
                              className="px-3 py-2.5 bg-gradient-to-br from-emerald-500 to-emerald-600 text-white text-sm rounded-lg hover:from-emerald-600 hover:to-emerald-700 font-bold shadow-md hover:shadow-lg transition-all"
                            >
                              <FaPlus className="inline mr-1" size={12} /> Producto
                            </button>
                            <button
                              onClick={() => startEditCategory(cat)}
                              className="px-3 py-2.5 bg-gradient-to-r from-gray-500 to-gray-600 text-white text-sm rounded-lg hover:from-gray-600 hover:to-gray-700 font-semibold shadow-md hover:shadow-lg transition-all"
                            >
                              <FaEdit className="inline mr-1" size={12} /> Editar
                            </button>
                            <button
                              onClick={() => deleteCategoryHandler(cat._id)}
                              className="px-3 py-2.5 bg-gradient-to-r from-red-500 to-red-600 text-white text-sm rounded-lg hover:from-red-600 hover:to-red-700 font-semibold shadow-md hover:shadow-lg transition-all"
                            >
                              <FaTrash className="inline mr-1" size={12} /> Eliminar
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  </div>

                  {/* Modal para crear/editar productos */}
                  {showProductForm && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                      <div className="bg-gradient-to-br from-white to-blue-50 p-8 rounded-2xl shadow-2xl w-full max-w-md border-2 border-blue-200">
                        <h2 className="text-2xl font-bold mb-6 text-slate-800">{editingProduct ? <><FaEdit className="inline mr-2" size={20} /> Editar Producto</> : <><FaPlus className="inline mr-2" size={20} /> Crear Producto en {categories.find(c => c._id === selectedCategory)?.name}</>}</h2>
                        <form onSubmit={handleProductSubmit} className="space-y-4">
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Nombre *</label>
                            <input
                              type="text"
                              value={productFormData.name}
                              onChange={e => setProductFormData({ ...productFormData, name: e.target.value })}
                              className="w-full border border-gray-300 p-3 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                              placeholder="Ej: Coca Cola..."
                              autoFocus
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Precio *</label>
                            <input
                              type="number"
                              step="0.01"
                              value={productFormData.price}
                              onChange={e => setProductFormData({ ...productFormData, price: e.target.value })}
                              className="w-full border border-gray-300 p-3 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                              placeholder="Ej: 5000"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">Descripción</label>
                            <textarea
                              value={productFormData.description}
                              onChange={e => setProductFormData({ ...productFormData, description: e.target.value })}
                              className="w-full border border-gray-300 p-3 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none h-20"
                              placeholder="Descripción opcional..."
                            />
                          </div>
                          <div className="flex gap-3">
                            <button
                              type="submit"
                              className="flex-1 px-6 py-3 bg-gradient-to-br from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-xl font-bold transition shadow-md"
                            >
                              {editingProduct ? 'Actualizar' : 'Crear'} Producto
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setShowProductForm(false)
                                setEditingProduct(null)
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
