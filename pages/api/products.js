const clientPromise = require('../../lib/mongodb')
const { ObjectId } = require('mongodb')
const { verifyToken } = require('../../lib/auth')
const cookie = require('cookie')

export default async function handler(req, res) {
  const cookies = req.headers.cookie || ''
  const parsed = cookie.parse(cookies || '')
  const token = parsed.token
  const payload = verifyToken(token)
  if (!payload) return res.status(401).json({ error: 'Not authenticated' })
  const userId = payload.sub

  const client = await clientPromise
  const db = client.db()
  const collection = db.collection('products')

  if (req.method === 'GET') {
    const categoryId = req.query.categoryId
    let query = { userId: new ObjectId(userId) }
    
    if (categoryId) {
      query.categoryId = new ObjectId(categoryId)
    }

    const products = await collection
      .find(query)
      .sort({ name: 1 })
      .toArray()
    
    return res.json(products.map(p => ({ 
      ...p, 
      _id: String(p._id), 
      userId: String(p.userId),
      categoryId: String(p.categoryId)
    })))
  }

  if (req.method === 'POST') {
    const body = req.body
    if (!body.categoryId || !body.name || body.price === undefined) {
      return res.status(400).json({ error: 'Missing categoryId, name or price' })
    }

    const categoryId = new ObjectId(body.categoryId)

    // Verificar que la categoría pertenece al usuario
    const categoriesCollection = db.collection('product_categories')
    const category = await categoriesCollection.findOne({
      _id: categoryId,
      userId: new ObjectId(userId)
    })
    if (!category) return res.status(403).json({ error: 'Category not found or forbidden' })

    const product = {
      userId: new ObjectId(userId),
      categoryId,
      name: body.name,
      description: body.description || '',
      price: parseFloat(body.price),
      createdAt: new Date()
    }
    const result = await collection.insertOne(product)
    return res.json({ 
      ...product, 
      _id: String(result.insertedId), 
      userId: String(product.userId),
      categoryId: String(product.categoryId)
    })
  }

  if (req.method === 'PUT') {
    const body = req.body
    if (!body._id) return res.status(400).json({ error: 'Missing _id' })
    
    const id = new ObjectId(body._id)
    const existing = await collection.findOne({ _id: id })
    if (!existing) return res.status(404).json({ error: 'Not found' })
    if (String(existing.userId) !== String(userId)) return res.status(403).json({ error: 'Forbidden' })

    await collection.updateOne(
      { _id: id },
      {
        $set: {
          name: body.name,
          description: body.description,
          price: parseFloat(body.price),
          updatedAt: new Date()
        }
      }
    )
    return res.json({ ok: true })
  }

  if (req.method === 'DELETE') {
    const body = req.body
    if (!body._id) return res.status(400).json({ error: 'Missing _id' })
    
    const id = new ObjectId(body._id)
    const existing = await collection.findOne({ _id: id })
    if (!existing) return res.status(404).json({ error: 'Not found' })
    if (String(existing.userId) !== String(userId)) return res.status(403).json({ error: 'Forbidden' })

    await collection.deleteOne({ _id: id })
    return res.json({ ok: true })
  }

  res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE'])
  res.status(405).end(`Method ${req.method} Not Allowed`)
}
