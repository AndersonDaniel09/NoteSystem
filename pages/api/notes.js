const clientPromise = require('../../lib/mongodb')
const { ObjectId } = require('mongodb')
const { verifyToken } = require('../../lib/auth')
const cookie = require('cookie')

function toJSON(item) {
  return Object.assign({}, item, { 
    _id: item._id ? String(item._id) : null, 
    userId: item.userId ? String(item.userId) : null,
    roomId: item.roomId ? String(item.roomId) : null
  })
}

function normalizeStatus(status) {
  if (status === 'en_proceso') return 'en_proceso'
  if (status === 'resuelta') return 'resuelta'
  return 'pendiente'
}

export default async function handler(req, res) {
  const cookies = req.headers.cookie || ''
  const parsed = cookie.parse(cookies || '')
  const token = parsed.token
  const payload = verifyToken(token)
  if (!payload) return res.status(401).json({ error: 'Not authenticated' })
  const userId = payload.sub

  const client = await clientPromise
  const db = client.db()
  const collection = db.collection('notes')

  if (req.method === 'GET') {
    const roomId = req.query.roomId
    let query = { userId: new ObjectId(userId) }
    
    if (roomId) {
      query.roomId = new ObjectId(roomId)
    } else if (req.query.normalOnly === 'true') {
      query.roomId = null
    }
    
    const items = await collection.find(query).sort({ createdAt: -1 }).toArray()
    return res.json(items.map(toJSON))
  }

  if (req.method === 'POST') {
    try {
      const body = req.body
      const now = new Date()
      
      // Si es nota de habitación, verificar si ya existe una nota en esa habitación
      if (body.roomId) {
        const existingNote = await collection.findOne({
          roomId: new ObjectId(body.roomId),
          userId: new ObjectId(userId)
        })
        
        if (existingNote && !body.mergeWithExisting) {
          // Devolver respuesta especial indicando que ya existe una nota
          return res.status(409).json({ 
            error: 'NOTE_EXISTS',
            message: 'Ya existe una nota en esta habitación',
            existingNoteId: String(existingNote._id),
            existingNote: toJSON(existingNote)
          })
        }
        
        // Si se indica que se debe fusionar con la existente
        if (body.mergeWithExisting && existingNote) {
          const existingId = new ObjectId(existingNote._id)
          
          // Combinar productos
          const mergedProducts = [...(existingNote.products || []), ...(body.products || [])]
          
          // Combinar servicios de lavandería
          const mergedLaundry = [...(existingNote.laundryServices || []), ...(body.laundryServices || [])]
          
          // Sumar totales
          const mergedTotal = (existingNote.totalAmount || 0) + (body.totalAmount || 0)
          
          const update = {
            products: mergedProducts,
            laundryServices: mergedLaundry,
            totalAmount: mergedTotal,
            updatedAt: now
          }
          
          await collection.updateOne({ _id: existingId }, { $set: update })
          const updated = await collection.findOne({ _id: existingId })
          return res.json(toJSON(updated))
        }
      }
      
      const note = { 
        title: body.title || '', 
        text: body.text || '', 
        priority: body.priority || 'normal', 
        status: normalizeStatus(body.status),
        assignee: body.assignee || '',
        dueDate: body.dueDate || null, 
        roomId: body.roomId ? new ObjectId(body.roomId) : null,
        products: body.products || [],
        laundryServices: body.laundryServices || [],
        totalAmount: body.totalAmount || 0,
        createdAt: now, 
        userId: new ObjectId(userId) 
      }
      const result = await collection.insertOne(note)
      return res.json(toJSON(Object.assign(note, { _id: result.insertedId })))
    } catch (err) {
      console.error('Error creating note:', err)
      return res.status(500).json({ error: 'Error al guardar la nota: ' + err.message })
    }
  }

  if (req.method === 'PUT') {
    const body = req.body
    if (!body._id) return res.status(400).json({ error: 'Missing _id' })
    const id = new ObjectId(body._id)
    const existing = await collection.findOne({ _id: id })
    if (!existing) return res.status(404).json({ error: 'Not found' })
    if (String(existing.userId) !== String(userId)) return res.status(403).json({ error: 'Forbidden' })
    const update = { 
      title: body.title, 
      text: body.text, 
      priority: body.priority, 
      status: normalizeStatus(body.status),
      assignee: body.assignee || '',
      dueDate: body.dueDate,
      roomId: body.roomId ? new ObjectId(body.roomId) : null,
      products: body.products || [],
      laundryServices: body.laundryServices || [],
      totalAmount: body.totalAmount || 0,
      updatedAt: new Date()
    }
    await collection.updateOne({ _id: id }, { $set: update })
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

  res.setHeader('Allow', ['GET','POST','PUT','DELETE'])
  res.status(405).end(`Method ${req.method} Not Allowed`)
}
