// Utilidades de validación en tiempo real

export const validators = {
  dni: (value) => {
    if (!value) return { valid: false, message: 'DNI es requerido' }
    if (!/^\d{8}$/.test(value)) return { valid: false, message: 'DNI debe tener 8 dígitos' }
    return { valid: true, message: 'DNI válido' }
  },

  email: (value) => {
    if (!value) return { valid: false, message: 'Email es requerido' }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(value)) return { valid: false, message: 'Email inválido' }
    return { valid: true, message: 'Email válido' }
  },

  required: (value, fieldName) => {
    if (!value || value.trim() === '') {
      return { valid: false, message: `${fieldName} es requerido` }
    }
    return { valid: true, message: '' }
  },

  number: (value, fieldName) => {
    if (!value) return { valid: false, message: `${fieldName} es requerido` }
    if (isNaN(value) || parseFloat(value) <= 0) {
      return { valid: false, message: `${fieldName} debe ser un número mayor a 0` }
    }
    return { valid: true, message: '' }
  },

  phone: (value) => {
    if (!value) return { valid: true, message: '' } // Opcional
    if (!/^\d{9}$/.test(value.replace(/\s/g, ''))) {
      return { valid: false, message: 'Teléfono debe tener 9 dígitos' }
    }
    return { valid: true, message: 'Teléfono válido' }
  },

  date: (value) => {
    if (!value) return { valid: true, message: '' } // Opcional
    const date = new Date(value)
    if (isNaN(date.getTime())) return { valid: false, message: 'Fecha inválida' }
    const today = new Date()
    if (date > today) return { valid: false, message: 'La fecha no puede ser futura' }
    return { valid: true, message: '' }
  },
}

export function validateField(name, value, validatorsList) {
  for (const validator of validatorsList) {
    const result = validator(value, name)
    if (!result.valid) {
      return result
    }
  }
  return { valid: true, message: '' }
}

