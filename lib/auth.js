const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const cookie = require('cookie')

const JWT_SECRET = process.env.JWT_SECRET || 'change_this'
const TOKEN_NAME = 'token'
const TOKEN_EXPIRES = 60 * 60 * 24 * 7 // 7 days

function hashPassword(password) {
  return bcrypt.hashSync(password, 10)
}

function verifyPassword(password, hash) {
  return bcrypt.compareSync(password, hash)
}

function signToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: `${TOKEN_EXPIRES}s` })
}

function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET)
  } catch (e) {
    return null
  }
}

function setTokenCookie(res, token) {
  const serialized = cookie.serialize(TOKEN_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: TOKEN_EXPIRES
  })
  res.setHeader('Set-Cookie', serialized)
}

function removeTokenCookie(res) {
  const serialized = cookie.serialize(TOKEN_NAME, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 0
  })
  res.setHeader('Set-Cookie', serialized)
}

module.exports = { hashPassword, verifyPassword, signToken, verifyToken, setTokenCookie, removeTokenCookie }
