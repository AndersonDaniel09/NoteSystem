const clientPromise = require('../../../lib/mongodb')
const { hashPassword, signToken, setTokenCookie } = require('../../../lib/auth')
const { validatePassword } = require('../../../lib/passwordPolicy')

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end()
  const { email, password, hotelName } = req.body
  const normalizedEmail = String(email || '').trim().toLowerCase()
  const normalizedHotelName = String(hotelName || '').trim()

  if (!normalizedEmail || !password || !normalizedHotelName) {
    return res.status(400).json({ error: 'Email, contrasena y nombre del hotel son obligatorios' })
  }

  const passwordError = validatePassword(password, normalizedEmail)
  if (passwordError) {
    return res.status(400).json({ error: passwordError })
  }

  const client = await clientPromise
  const db = client.db()
  const users = db.collection('users')
  const userSettings = db.collection('user_settings')

  const existing = await users.findOne({ email: normalizedEmail })
  if (existing) return res.status(400).json({ error: 'Ya existe un usuario con ese correo' })

  const user = { email: normalizedEmail, password: hashPassword(password), createdAt: new Date() }
  const result = await users.insertOne(user)

  await userSettings.insertOne({
    userId: result.insertedId,
    priorityColors: {
      low: '#10b981',
      normal: '#3b82f6',
      high: '#ef4444',
    },
    logoUrl: null,
    hotelName: normalizedHotelName,
    createdAt: new Date(),
    updatedAt: new Date()
  })

  const token = signToken({ sub: String(result.insertedId), email: normalizedEmail })
  setTokenCookie(res, token)

  res.json({ ok: true, user: { _id: result.insertedId, email: normalizedEmail } })
}
