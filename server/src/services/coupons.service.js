import Coupon from '../models/Coupon.js'

export async function validateCoupon(code, subtotal) {
  const coupon = await Coupon.findOne({ code: code.toUpperCase() })
  const invalid =
    !coupon ||
    !coupon.isActive ||
    (coupon.expiresAt && coupon.expiresAt < new Date()) ||
    (coupon.maxUses && coupon.usedCount >= coupon.maxUses)
  if (invalid) return { valid: false, message: 'Coupon is invalid or expired' }
  if (coupon.minOrder && subtotal < coupon.minOrder) {
    return { valid: false, message: `Coupon requires a minimum order of $${coupon.minOrder}` }
  }
  const amount = coupon.type === 'percent' ? subtotal * (coupon.value / 100) : coupon.value
  return { valid: true, coupon, discount: Math.min(amount, subtotal) }
}
