import { Router } from 'express'
import express from 'express'
import { stripe } from '../config/stripe.js'
import Order from '../models/Order.js'
import MenuItem from '../models/MenuItem.js'
import User from '../models/User.js'
import Coupon from '../models/Coupon.js'
import LoyaltyTransaction from '../models/LoyaltyTransaction.js'

const router = Router()

router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  let event
  try {
    event = stripe.webhooks.constructEvent(req.body, req.headers['stripe-signature'], process.env.STRIPE_WEBHOOK_SECRET)
  } catch (err) {
    return res.status(400).send(`Webhook Error: ${err.message}`)
  }

  if (event.type === 'payment_intent.succeeded') {
    const pi = event.data.object
    const order = await Order.findOne({ paymentIntentId: pi.id })

    if (order && order.status === 'pending_payment') {
      order.status = 'paid'
      await order.save()

      await Promise.all(
        order.items.map((item) => MenuItem.findByIdAndUpdate(item.menuItemId, { $inc: { 'stats.totalOrdered': item.qty } })),
      )

      if (order.discount?.couponCode) {
        await Coupon.findOneAndUpdate({ code: order.discount.couponCode }, { $inc: { usedCount: 1 } })
      }

      if (!order.userId) return res.json({ received: true }) // guest order: no loyalty/referral/profile updates

      const earnPoints = Math.floor(order.total)
      const redeemPoints = order.loyaltyRedemption?.points || 0
      const netPoints = earnPoints - redeemPoints
      if (netPoints !== 0) {
        await User.findByIdAndUpdate(order.userId, { $inc: { loyaltyPoints: netPoints } })
      }
      if (earnPoints > 0) {
        await LoyaltyTransaction.create({
          userId: order.userId,
          type: 'earn',
          points: earnPoints,
          orderId: order._id,
          note: `Order ${order.orderNumber}`,
        })
      }
      if (redeemPoints > 0) {
        await LoyaltyTransaction.create({
          userId: order.userId,
          type: 'redeem',
          points: -redeemPoints,
          orderId: order._id,
          note: `Order ${order.orderNumber}`,
        })
      }

      await User.findByIdAndUpdate(order.userId, {
        lastOrderSummary: { itemNames: order.items.map((i) => i.name), at: new Date() },
      })

      const paidOrderCount = await Order.countDocuments({ userId: order.userId, status: 'paid' })
      if (paidOrderCount === 1) {
        const referee = await User.findById(order.userId)
        const referrer = referee?.referredBy && (await User.findOne({ referralCode: referee.referredBy }))
        if (referrer) {
          await User.findByIdAndUpdate(referee._id, { $inc: { loyaltyPoints: 50 } })
          await User.findByIdAndUpdate(referrer._id, { $inc: { loyaltyPoints: 50 } })
          await LoyaltyTransaction.create({
            userId: referee._id,
            type: 'referral',
            points: 50,
            orderId: order._id,
            note: 'Referral bonus',
          })
          await LoyaltyTransaction.create({
            userId: referrer._id,
            type: 'referral',
            points: 50,
            orderId: order._id,
            note: `Referral bonus (referred ${referee.email})`,
          })
        }
      }
    }
  }

  res.json({ received: true })
})

export default router
