const commonPasswords = new Set([
  '123456',
  '12345678',
  '123456789',
  'password',
  'password123',
  'qwerty',
  'admin123',
  'letmein',
  'welcome123'
])

function validatePassword(password, email = '') {
  const value = String(password || '')
  const normalized = value.toLowerCase()
  const emailName = String(email || '').split('@')[0].toLowerCase()

  if (value.length < 10) {
    return 'La contrasena debe tener minimo 10 caracteres'
  }

  if (!/[A-Z]/.test(value)) {
    return 'La contrasena debe incluir al menos una letra mayuscula'
  }

  if (!/[a-z]/.test(value)) {
    return 'La contrasena debe incluir al menos una letra minuscula'
  }

  if (!/[0-9]/.test(value)) {
    return 'La contrasena debe incluir al menos un numero'
  }

  if (!/[^A-Za-z0-9]/.test(value)) {
    return 'La contrasena debe incluir al menos un simbolo'
  }

  if (commonPasswords.has(normalized)) {
    return 'Esa contrasena es demasiado comun. Usa una mas segura'
  }

  if (emailName && emailName.length >= 3 && normalized.includes(emailName)) {
    return 'La contrasena no debe contener tu correo'
  }

  return ''
}

module.exports = { validatePassword }