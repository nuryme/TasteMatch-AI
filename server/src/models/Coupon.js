import mongoose from 'mongoose'

const couponSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true, uppercase: true },
  type: { type: String, enum: ['percent', 'fixed'], required: true },
  value: { type: Number, required: true },
  minOrder: Number,
  maxUses: Number,
  usedCount: { type: Number, default: 0 },
  expiresAt: Date,
  isActive: { type: Boolean, default: true },
  source: { type: String, enum: ['admin', 'loyalty', 'birthday', 'referral'], default: 'admin' },
})

export default mongoose.model('Coupon', couponSchema)
