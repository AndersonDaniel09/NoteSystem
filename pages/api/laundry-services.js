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
  const collection = db.collection('laundry_services')

  // GET - Obtener todos los servicios
  if (req.method === 'GET') {
    const services = await collection
      .find({ userId: new ObjectId(userId) })
      .sort({ createdAt: -1 })
      .toArray()
    
    return res.json(services.map(s => ({ 
      ...s, 
      _id: String(s._id), 
      userId: String(s.userId)
    })))
  }

  // POST - Crear nuevo servicio
  if (req.method === 'POST') {
    const { name, price } = req.body
    
    if (!name || !price) {
      return res.status(400).json({ error: 'Name and price are required' })
    }

    const service = {
      userId: new ObjectId(userId),
      name: name.trim(),
      price: parseFloat(price),
      createdAt: new Date()
    }
    
    const result = await collection.insertOne(service)
    return res.json({ 
      ...service, 
      _id: String(result.insertedId), 
      userId: String(service.userId)
    })
  }

  // PUT - Editar servicio
  if (req.method === 'PUT') {
    const { id } = req.query
    const { name, price } = req.body
    
    if (!id || !name || !price) {
      return res.status(400).json({ error: 'Missing id, name or price' })
    }

    const serviceId = new ObjectId(id)
    const existing = await collection.findOne({ _id: serviceId })
    
    if (!existing) {
      return res.status(404).json({ error: 'Service not found' })
    }
    
    if (String(existing.userId) !== String(userId)) {
      return res.status(403).json({ error: 'Forbidden' })
    }

    const result = await collection.updateOne(
      { _id: serviceId },
      { 
        $set: { 
          name: name.trim(),
          price: parseFloat(price),
          updatedAt: new Date()
        } 
      }
    )
    
    return res.json({ ok: true })
  }

  // DELETE - Eliminar servicio
  if (req.method === 'DELETE') {
    const { id } = req.query
    
    if (!id) {
      return res.status(400).json({ error: 'Missing id' })
    }

    const serviceId = new ObjectId(id)
    const existing = await collection.findOne({ _id: serviceId })
    
    if (!existing) {
      return res.status(404).json({ error: 'Service not found' })
    }
    
    if (String(existing.userId) !== String(userId)) {
      return res.status(403).json({ error: 'Forbidden' })
    }

    await collection.deleteOne({ _id: serviceId })
    return res.json({ ok: true })
  }

  res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE'])
  res.status(405).end(`Method ${req.method} Not Allowed`)
}
