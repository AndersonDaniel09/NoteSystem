const clientPromise = require('../../../lib/mongodb')
const { verifyPassword, signToken, setTokenCookie } = require('../../../lib/auth')

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end()
  const { email, password } = req.body
  const normalizedEmail = String(email || '').trim().toLowerCase()
  if (!normalizedEmail || !password) return res.status(400).json({ error: 'Missing email or password' })

  const client = await clientPromise
  const db = client.db()
  const users = db.collection('users')

  const user = await users.findOne({ email: normalizedEmail })
  if (!user) return res.status(401).json({ error: 'Invalid credentials' })

  const ok = verifyPassword(password, user.password)
  if (!ok) return res.status(401).json({ error: 'Invalid credentials' })

  const token = signToken({ sub: String(user._id), email: normalizedEmail })
  setTokenCookie(res, token)

  res.json({ ok: true, user: { _id: user._id, email: user.email } })
}
