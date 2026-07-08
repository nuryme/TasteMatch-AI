import mongoose from 'mongoose'

const orderSchema = new mongoose.Schema({
  orderNumber: { type: String, required: true, unique: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
  guestInfo: { name: String, email: String },
  items: [
    {
      menuItemId: { type: mongoose.Schema.Types.ObjectId, ref: 'MenuItem' },
      name: String,
      unitPrice: Number,
      qty: Number,
      customizations: [{ name: String, option: String, priceDelta: Number }],
    },
  ],
  subtotal: Number,
  discount: { couponCode: String, amount: { type: Number, default: 0 } },
  loyaltyRedemption: { points: Number, amount: Number },
  deliveryFee: { type: Number, default: 0 },
  total: Number,
  fulfillment: { type: String, enum: ['delivery', 'pickup', 'dine-in'], required: true },
  address: {},
  reservationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Reservation' },
  status: {
    type: String,
    enum: ['pending_payment', 'paid', 'preparing', 'ready', 'out_for_delivery', 'completed', 'cancelled'],
    default: 'pending_payment',
    index: true,
  },
  paymentIntentId: String,
  upsellShown: [String],
  upsellAccepted: [String],
  createdAt: { type: Date, default: Date.now, index: true },
})

export default mongoose.model('Order', orderSchema)
