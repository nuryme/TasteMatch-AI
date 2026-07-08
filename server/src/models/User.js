import mongoose from 'mongoose'
import crypto from 'node:crypto'

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true },
  name: String,
  photoURL: String,
  role: { type: String, enum: ['customer', 'staff', 'admin'], default: 'customer' },
  favorites: [{ type: mongoose.Schema.Types.ObjectId, ref: 'MenuItem' }],
  loyaltyPoints: { type: Number, default: 0 },
  birthday: Date,
  lastBirthdayCouponYear: Number,
  referralCode: {
    type: String,
    unique: true,
    default: () => crypto.randomBytes(4).toString('hex'),
  },
  referredBy: String,
  allergies: [String],
  lastOrderSummary: { itemNames: [String], at: Date },
  createdAt: { type: Date, default: Date.now },
})

export default mongoose.model('User', userSchema)
