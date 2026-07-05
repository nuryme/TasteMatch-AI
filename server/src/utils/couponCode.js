import crypto from 'node:crypto'

export function generateCouponCode(prefix) {
  return `${prefix}${crypto.randomBytes(3).toString('hex').toUpperCase()}`
}
