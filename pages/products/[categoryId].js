import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import cookie from 'cookie'
import { FaBox, FaPlus, FaEdit, FaTrash, FaShoppingBag, FaExclamationTriangle, FaCheckCircle, FaFileAlt, FaBuilding, FaTshirt, FaCog, FaDoorOpen, FaUser } from 'react-icons/fa'
import useConfirmDialog from '../../lib/useConfirmDialog'

export default function CategoryProducts() {
  const router = useRouter()
  const { confirmAction, confirmDialog } = useConfirmDialog()
  const { categoryId } = router.query
  const [user, setUser] = useState(null)
  const [category, setCategory] = useState(null)
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  
  // Product form states
  const [showProductForm, setShowProductForm] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState('')
  const [productFormData, setProductFormData] = useState({ name: '', description: '', price: '' })
  const [editingProduct, setEditingProduct] = useState(null)
  
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    if (!categoryId) return

    fetchMe()
    fetchCategory()
    fetchProducts()
  }, [categoryId])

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

  async function fetchCategory() {
    try {
      const res = await fetch(`/api/product-categories`)
      if (res.ok) {
        const data = await res.json()
        const cat = data.find(c => c._id === categoryId)
        setCategory(cat)
      }
    } catch (err) {
      console.error('Error fetching category:', err)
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
    } finally {
      setLoading(false)
    }
  }

  async function handleProductSubmit(e) {
    e.preventDefault()
    if (!productFormData.name || !productFormData.price) {
      setError('Nombre y precio are required')
      return
    }

    try {
      const method = editingProduct ? 'PUT' : 'POST'
      const url = editingProduct ? `/api/products/${editingProduct._id}` : '/api/products'
      
      const payload = {
        name: productFormData.name,
        description: productFormData.description,
        price: parseFloat(productFormData.price),
        categoryId: categoryId
      }

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      if (!res.ok) {
        const data = await res.json()
        setError(data.error || 'Error al guardar el producto')
        return
      }

      setSuccess(`Producto ${editingProduct ? 'actualizado' : 'creado'} exitosamente`)
      setShowProductForm(false)
      setEditingProduct(null)
      setProductFormData({ name: '', description: '', price: '' })
      fetchProducts()
    } catch (err) {
      setError('Error: ' + err.message)
    }
  }

  function startEditProduct(prod) {
    setEditingProduct(prod)
    setProductFormData({
      name: prod.name,
      description: prod.description || '',
      price: prod.price.toString()
    })
    setShowProductForm(true)
  }

  async function deleteProductHandler(productId) {
    const confirmed = await confirmAction({
      title: 'Eliminar producto',
      message: 'El producto seleccionado sera eliminado de forma permanente.',
      confirmText: 'Eliminar producto',
      cancelText: 'Cancelar',
      tone: 'danger'
    })
    if (!confirmed) return

    try {
      const res = await fetch(`/api/products/${productId}`, {
        method: 'DELETE'
      })

      if (!res.ok) {
        const data = await res.json()
        setError(data.error || 'Error al eliminar el producto')
        return
      }

      setSuccess('Producto eliminado')
      fetchProducts()
    } catch (err) {
      setError('Error: ' + err.message)
    }
  }

  const categoryProducts = products.filter(p => p.categoryId === categoryId)

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <p className="text-gray-600 text-lg">Cargando...</p>
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-gray-100 flex flex-col">
      <header className="bg-gradient-to-br from-white to-gray-50 shadow-md border-b-2 border-gray-200">
        <div className="px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <FaShoppingBag className="text-blue-600" size={32} />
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
                className="w-full text-left px-3 py-2 rounded-md text-sm font-semibold bg-gray-100 text-gray-900 whitespace-nowrap"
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
          <div className="sticky top-0 bg-gradient-to-r from-white to-gray-50 shadow-md z-10 border-b-2 border-blue-200">
            <div className="px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => router.push('/manage-products')}
                  className="px-4 py-2 bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800 text-white rounded-lg font-semibold transition shadow-md hover:shadow-lg"
                >
                  ← Volver
                </button>
                <div>
                  <h1 className="text-xl md:text-2xl font-bold text-gray-800"><FaShoppingBag className="inline mr-2" size={22} />{category?.name || 'Categoría'}</h1>
                  <p className="text-xs text-gray-500">Productos disponibles</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-4 py-2 rounded-xl shadow-lg">
                  <div className="text-xs font-semibold uppercase tracking-wider">Productos</div>
                  <div className="text-2xl font-bold text-center">{categoryProducts.length}</div>
                </div>
              </div>
            </div>
          </div>

          <div className="px-6 py-8">
        {error && (
          <div className="mb-6 p-5 bg-red-50 border-l-4 border-red-600 text-red-700 rounded-xl shadow-lg flex items-center gap-3">
            <FaExclamationTriangle className="text-2xl text-red-600" />
            <span className="font-bold text-base">{error}</span>
          </div>
        )}
        {success && (
          <div className="mb-6 p-5 bg-emerald-50 border-l-4 border-emerald-600 text-emerald-700 rounded-xl shadow-lg flex items-center gap-3">
            <FaCheckCircle className="text-2xl text-emerald-600" />
            <span className="font-bold text-base">{success}</span>
          </div>
        )}

        {!showProductForm ? (
          <button
            onClick={() => {
              setShowProductForm(true)
              setEditingProduct(null)
              setProductFormData({ name: '', description: '', price: '' })
            }}
            className="mb-8 px-8 py-4 bg-gradient-to-br from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-2xl font-bold transition shadow-xl hover:shadow-2xl text-lg"
          >
            <FaPlus className="inline mr-2" /> Nuevo Producto
          </button>
        ) : (
          <div className="mb-6 bg-gradient-to-br from-white to-blue-50 p-6 rounded-xl shadow-lg border-2 border-blue-200">
            <h2 className="text-xl font-bold mb-4 text-gray-800">
              {editingProduct ? (
                <>
                  <FaEdit className="inline mr-2" /> Editar Producto
                </>
              ) : (
                <>
                  <FaPlus className="inline mr-2" /> Crear Nuevo Producto
                </>
              )}
            </h2>
            <form onSubmit={handleProductSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Nombre *</label>
                <input
                  type="text"
                  value={productFormData.name}
                  onChange={e => setProductFormData({ ...productFormData, name: e.target.value })}
                  className="w-full border border-gray-300 p-3 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Ej: Coca Cola..."
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                  className="flex-1 px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-lg font-semibold transition shadow-md hover:shadow-lg"
                >
                  {editingProduct ? 'Actualizar' : 'Crear'} Producto
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowProductForm(false)
                    setEditingProduct(null)
                  }}
                  className="flex-1 px-4 py-2 bg-gradient-to-r from-gray-400 to-gray-500 hover:from-gray-500 hover:to-gray-600 text-white rounded-lg font-semibold transition shadow-md hover:shadow-lg"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        )}

        {categoryProducts.length === 0 ? (
          <div className="text-center p-12 bg-gradient-to-br from-white to-blue-50 rounded-xl shadow-lg border-2 border-blue-200">
            <div className="text-6xl mb-4 flex justify-center">
              <FaBox />
            </div>
            <p className="text-lg font-semibold text-gray-800 mb-2">No hay productos en esta categoría</p>
            <p className="text-sm text-gray-600">Crea tu primer producto para empezar</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {categoryProducts.map((prod, idx) => (
              <div key={prod._id} className="bg-gradient-to-br from-white to-blue-50 p-6 rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 border-2 border-blue-100 hover:border-blue-300 flex flex-col">
                <div className="flex items-start gap-3 mb-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center text-white text-xl font-bold shadow-md">
                    {idx + 1}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-gray-800">{prod.name}</h3>
                    <p className="text-xs text-blue-600 font-semibold">{category?.name}</p>
                  </div>
                </div>
                <div className="mb-3">
                  <div className="inline-block bg-gradient-to-br from-emerald-600 to-emerald-700 text-white px-5 py-3 rounded-xl shadow-lg">
                    <div className="text-xs font-bold uppercase tracking-wider">Precio</div>
                    <div className="text-2xl font-bold">$ {prod.price.toLocaleString()}</div>
                  </div>
                </div>
                {prod.description && (
                  <p className="text-sm text-gray-600 mb-4 flex-1 bg-white bg-opacity-50 p-3 rounded-lg">{prod.description}</p>
                )}
                <div className="flex gap-2 mt-auto">
                  <button
                    onClick={() => startEditProduct(prod)}
                    className="flex-1 px-3 py-2 bg-gradient-to-r from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700 text-white text-sm rounded-lg font-semibold shadow-md hover:shadow-lg transition"
                    title="Editar producto"
                  >
                    <FaEdit className="inline" />
                  </button>
                  <button
                    onClick={() => deleteProductHandler(prod._id)}
                    className="flex-1 px-3 py-2 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white text-sm rounded-lg font-semibold shadow-md hover:shadow-lg transition"
                    title="Eliminar producto"
                  >
                    <FaTrash className="inline" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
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
