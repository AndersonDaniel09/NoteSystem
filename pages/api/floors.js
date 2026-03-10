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
  const collection = db.collection('floors')

  if (req.method === 'GET') {
    const floors = await collection
      .find({ userId: new ObjectId(userId) })
      .sort({ floorNumber: 1 })
      .toArray()
    return res.json(floors.map(f => ({ ...f, _id: String(f._id), userId: String(f.userId) })))
  }

  if (req.method === 'POST') {
    const body = req.body
    if (!body.floorNumber || !body.name) {
      return res.status(400).json({ error: 'Missing floorNumber or name' })
    }

    // Verificar si ya existe un piso con este número
    const existing = await collection.findOne({
      userId: new ObjectId(userId),
      floorNumber: body.floorNumber
    })
    if (existing) {
      return res.status(400).json({ error: 'Floor number already exists' })
    }

    const floor = {
      userId: new ObjectId(userId),
      floorNumber: parseInt(body.floorNumber),
      name: body.name,
      description: body.description || '',
      createdAt: new Date()
    }
    const result = await collection.insertOne(floor)
    return res.json({ ...floor, _id: String(result.insertedId), userId: String(floor.userId) })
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

    // Eliminar todas las habitaciones asociadas
    const roomsCollection = db.collection('rooms')
    await roomsCollection.deleteMany({ floorId: id })

    // Eliminar el piso
    await collection.deleteOne({ _id: id })
    return res.json({ ok: true })
  }

  res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE'])
  res.status(405).end(`Method ${req.method} Not Allowed`)
}
