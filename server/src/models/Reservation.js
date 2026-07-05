import mongoose from 'mongoose'

const reservationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  name: { type: String, required: true },
  phone: { type: String, required: true },
  email: String,
  date: { type: String, required: true },
  time: { type: String, required: true },
  guests: { type: Number, required: true },
  specialRequests: String,
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'declined', 'seated', 'no-show'],
    default: 'pending',
  },
  linkedOrderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
  createdAt: { type: Date, default: Date.now },
})

export default mongoose.model('Reservation', reservationSchema)
