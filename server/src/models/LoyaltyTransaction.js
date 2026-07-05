import mongoose from 'mongoose'

const loyaltyTransactionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  type: { type: String, enum: ['earn', 'redeem', 'birthday', 'referral'], required: true },
  points: { type: Number, required: true },
  orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
  note: String,
  createdAt: { type: Date, default: Date.now },
})

export default mongoose.model('LoyaltyTransaction', loyaltyTransactionSchema)
