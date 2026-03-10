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
  const collection = db.collection('user_settings')

  if (req.method === 'GET') {
    const settings = await collection.findOne({ userId: new ObjectId(userId) })
    if (!settings) {
      return res.json({
        priorityColors: {
          low: '#10b981',
          normal: '#3b82f6',
          high: '#ef4444',
        },
        logoUrl: null,
        hotelName: null
      })
    }
    return res.json(settings)
  }

  if (req.method === 'PUT') {
    const body = req.body
    const update = {
      userId: new ObjectId(userId),
      priorityColors: body.priorityColors,
      logoUrl: body.logoUrl,
      hotelName: body.hotelName,
      updatedAt: new Date()
    }
    
    await collection.updateOne(
      { userId: new ObjectId(userId) },
      { $set: update },
      { upsert: true }
    )
    
    return res.json({ ok: true })
  }

  res.setHeader('Allow', ['GET', 'PUT'])
  res.status(405).end(`Method ${req.method} Not Allowed`)
}
