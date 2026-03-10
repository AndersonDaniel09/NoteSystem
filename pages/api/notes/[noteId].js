const clientPromise = require('../../../lib/mongodb')
const { ObjectId } = require('mongodb')
const { verifyToken } = require('../../../lib/auth')
const cookie = require('cookie')

export default async function handler(req, res) {
  const cookies = req.headers.cookie || ''
  const parsed = cookie.parse(cookies || '')
  const token = parsed.token
  const payload = verifyToken(token)
  if (!payload) return res.status(401).json({ error: 'Not authenticated' })
  const userId = payload.sub

  const { noteId } = req.query

  if (!noteId) {
    return res.status(400).json({ error: 'Missing noteId' })
  }

  const client = await clientPromise
  const db = client.db()
  const notesCollection = db.collection('notes')
  const roomsCollection = db.collection('rooms')
  const floorsCollection = db.collection('floors')

  // GET - Obtener nota individual
  if (req.method === 'GET') {
    try {
      const note = await notesCollection.findOne({ 
        _id: new ObjectId(noteId),
        userId: new ObjectId(userId)
      })

      if (!note) {
        return res.status(404).json({ error: 'Note not found' })
      }

      // Obtener detalles de la habitación si existe
      let roomDetails = null
      if (note.roomId) {
        const room = await roomsCollection.findOne({ _id: note.roomId })
        if (room) {
          const floor = await floorsCollection.findOne({ _id: room.floorId })
          roomDetails = {
            roomName: room.name,
            roomNumber: room.roomNumber,
            floorName: floor ? floor.name : null,
            floorNumber: floor ? floor.floorNumber : null
          }
        }
      }

      return res.json({
        ...note,
        _id: String(note._id),
        userId: String(note.userId),
        roomId: note.roomId ? String(note.roomId) : null,
        roomDetails
      })
    } catch (err) {
      return res.status(500).json({ error: 'Server error' })
    }
  }

  // PUT - Actualizar productos y servicios de la nota
  if (req.method === 'PUT') {
    try {
      const { products, laundryServices, totalAmount } = req.body

      const note = await notesCollection.findOne({ 
        _id: new ObjectId(noteId),
        userId: new ObjectId(userId)
      })

      if (!note) {
        return res.status(404).json({ error: 'Note not found' })
      }

      await notesCollection.updateOne(
        { _id: new ObjectId(noteId) },
        { 
          $set: { 
            products: products || [],
            laundryServices: laundryServices || [],
            totalAmount: totalAmount || 0,
            updatedAt: new Date()
          } 
        }
      )

      return res.json({ ok: true })
    } catch (err) {
      return res.status(500).json({ error: 'Server error' })
    }
  }

  res.setHeader('Allow', ['GET', 'PUT'])
  res.status(405).end(`Method ${req.method} Not Allowed`)
}
