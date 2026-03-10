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
  const collection = db.collection('rooms')

  if (req.method === 'GET') {
    const floorId = req.query.floorId
    let query = { userId: new ObjectId(userId) }
    
    if (floorId) {
      query.floorId = new ObjectId(floorId)
    }

    const rooms = await collection
      .find(query)
      .sort({ roomNumber: 1 })
      .toArray()
    
    return res.json(rooms.map(r => ({ 
      ...r, 
      _id: String(r._id), 
      userId: String(r.userId),
      floorId: String(r.floorId)
    })))
  }

  if (req.method === 'POST') {
    const body = req.body
    if (!body.floorId || !body.roomNumber || !body.name) {
      return res.status(400).json({ error: 'Missing floorId, roomNumber or name' })
    }

    const floorId = new ObjectId(body.floorId)

    // Verificar que el piso pertenece al usuario
    const floorsCollection = db.collection('floors')
    const floor = await floorsCollection.findOne({
      _id: floorId,
      userId: new ObjectId(userId)
    })
    if (!floor) return res.status(403).json({ error: 'Floor not found or forbidden' })

    // Verificar que no existe una habitación con este número en este piso
    const existing = await collection.findOne({
      floorId,
      roomNumber: body.roomNumber
    })
    if (existing) {
      return res.status(400).json({ error: 'Room number already exists in this floor' })
    }

    const room = {
      userId: new ObjectId(userId),
      floorId,
      roomNumber: parseInt(body.roomNumber),
      name: body.name,
      description: body.description || '',
      status: body.status || 'available', // available, occupied, cleaning
      createdAt: new Date()
    }
    const result = await collection.insertOne(room)
    return res.json({ 
      ...room, 
      _id: String(result.insertedId), 
      userId: String(room.userId),
      floorId: String(room.floorId)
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
          status: body.status,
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
