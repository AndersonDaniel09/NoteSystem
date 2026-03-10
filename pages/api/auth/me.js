const clientPromise = require('../../../lib/mongodb')
const { verifyToken } = require('../../../lib/auth')
const { ObjectId } = require('mongodb')

export default async function handler(req, res) {
  const cookies = req.headers.cookie
  if (!cookies) return res.status(401).json({ error: 'Not authenticated' })
  const token = cookies.split(';').map(c => c.trim()).find(c => c.startsWith('token='))
  if (!token) return res.status(401).json({ error: 'Not authenticated' })
  const value = token.split('=')[1]
  const payload = verifyToken(value)
  if (!payload) return res.status(401).json({ error: 'Not authenticated' })

  const client = await clientPromise
  const db = client.db()
  const users = db.collection('users')
  const userSettings = db.collection('user_settings')
  const user = await users.findOne({ _id: new ObjectId(payload.sub) })
  if (!user) return res.status(401).json({ error: 'Not found' })

  const settings = await userSettings.findOne({ userId: new ObjectId(payload.sub) })

  res.json({
    ok: true,
    user: {
      _id: user._id,
      email: user.email,
      logoUrl: settings?.logoUrl || null,
      hotelName: settings?.hotelName || ''
    }
  })
}
