import mongoose from 'mongoose'

const aiCacheSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true },
  feature: { type: String, enum: ['recommend', 'search', 'upsell', 'reviewSummary'], required: true },
  response: mongoose.Schema.Types.Mixed,
  menuVersion: Number,
  createdAt: { type: Date, default: Date.now },
  expiresAt: { type: Date, index: { expires: 0 } },
})

export default mongoose.model('AiCache', aiCacheSchema)
