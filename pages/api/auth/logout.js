const { removeTokenCookie } = require('../../../lib/auth')

export default async function handler(req, res) {
  removeTokenCookie(res)
  res.json({ ok: true })
}
