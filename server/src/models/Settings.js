import mongoose from 'mongoose'

// Single-document collection; read with Settings.findOne()
const settingsSchema = new mongoose.Schema({
  aiEnabled: { type: Boolean, default: true },
  aiRules: { type: String, default: '' },
  highlightPopular: { type: Boolean, default: true },
  highlightChefsPicks: { type: Boolean, default: true },
  highlightSeasonal: { type: Boolean, default: true },
  deliveryFee: { type: Number, default: 3 },
  minDeliveryOrder: { type: Number, default: 10 },
  openingHours: {},
  reservationSlots: {},
  menuVersion: { type: Number, default: 1 },
})

export default mongoose.model('Settings', settingsSchema)
