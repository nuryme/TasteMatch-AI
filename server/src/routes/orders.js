import { Router } from 'express'
import { z } from 'zod'
import Order from '../models/Order.js'
import MenuItem from '../models/MenuItem.js'
import User from '../models/User.js'
import { verifyToken, optionalAuth } from '../middleware/verifyToken.js'
import { verifyStaff } from '../middleware/verifyStaff.js'
import { validate } from '../middleware/validate.js'
import { getSettings } from '../services/settings.service.js'
import { validateCoupon } from '../services/coupons.service.js'
import { stripe } from '../config/stripe.js'
import { generateOrderNumber } from '../utils/orderNumber.js'

const router = Router()

const createOrderSchema = z.object({
  items: z
    .array(
      z.object({
        menuItemId: z.string().min(1),
        qty: z.number().int().positive(),
        customizations: z.array(z.object({ name: z.string(), option: z.string() })).optional(),
      }),
    )
    .min(1),
  fulfillment: z.enum(['delivery', 'pickup', 'dine-in']),
  address: z.record(z.string(), z.any()).optional(),
  reservationId: z.string().optional(),
  couponCode: z.string().optional(),
  useLoyaltyPoints: z.boolean().optional(),
  guestInfo: z.object({ name: z.string().min(1), email: z.string().email() }).optional(),
})

router.post('/', optionalAuth, validate(createOrderSchema), async (req, res, next) => {
  try {
    const { items, fulfillment, address, reservationId, couponCode, useLoyaltyPoints, guestInfo } = req.body
    const user = req.user ? await User.findById(req.user.id) : null
    if (req.user && !user) return res.status(404).json({ message: 'User not found' })
    if (!user && !guestInfo) return res.status(400).json({ message: 'Name and email are required for guest checkout' })

    const menuItems = await MenuItem.find({ _id: { $in: items.map((i) => i.menuItemId) } })
    const menuItemsById = new Map(menuItems.map((m) => [String(m._id), m]))

    const orderItems = []
    let subtotal = 0
    for (const line of items) {
      const menuItem = menuItemsById.get(line.menuItemId)
      if (!menuItem || !menuItem.isAvailable) {
        return res.status(400).json({ message: `Item unavailable: ${line.menuItemId}` })
      }
      const chosenCustomizations = (line.customizations || []).map((c) => {
        const group = menuItem.customizations?.find((g) => g.name === c.name)
        const option = group?.options?.find((o) => o.label === c.option)
        if (!option) throw Object.assign(new Error(`Invalid customization: ${c.name}`), { status: 400 })
        return { name: c.name, option: c.option, priceDelta: option.priceDelta }
      })
      const unitPrice = menuItem.price + chosenCustomizations.reduce((s, c) => s + c.priceDelta, 0)
      subtotal += unitPrice * line.qty
      orderItems.push({
        menuItemId: menuItem._id,
        name: menuItem.name,
        unitPrice,
        qty: line.qty,
        customizations: chosenCustomizations,
      })
    }

    const settings = await getSettings()
    if (fulfillment === 'delivery' && subtotal < settings.minDeliveryOrder) {
      return res.status(400).json({ message: `Minimum order for delivery is $${settings.minDeliveryOrder}` })
    }
    const deliveryFee = fulfillment === 'delivery' ? settings.deliveryFee : 0

    let discount = { amount: 0 }
    if (couponCode) {
      const result = await validateCoupon(couponCode, subtotal)
      if (!result.valid) return res.status(400).json({ message: result.message })
      discount = { couponCode: result.coupon.code, amount: result.discount }
    }

    let loyaltyRedemption
    if (useLoyaltyPoints && user && user.loyaltyPoints >= 100) {
      const blocks = Math.floor(user.loyaltyPoints / 100)
      const points = blocks * 100
      const amount = Math.min(blocks * 5, subtotal + deliveryFee - discount.amount)
      if (amount > 0) loyaltyRedemption = { points, amount }
    }

    const total = Math.max(0, subtotal + deliveryFee - discount.amount - (loyaltyRedemption?.amount || 0))

    const order = await Order.create({
      orderNumber: generateOrderNumber(),
      userId: user?._id,
      guestInfo: user ? undefined : guestInfo,
      items: orderItems,
      subtotal,
      discount,
      loyaltyRedemption,
      deliveryFee,
      total,
      fulfillment,
      address,
      reservationId,
    })

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(total * 100),
      currency: 'usd',
      metadata: { orderId: String(order._id), orderNumber: order.orderNumber },
    })
    order.paymentIntentId = paymentIntent.id
    await order.save()

    res.status(201).json({
      clientSecret: paymentIntent.client_secret,
      orderId: order._id,
      orderNumber: order.orderNumber,
      total,
    })
  } catch (err) {
    next(err)
  }
})

router.get('/mine', verifyToken, async (req, res, next) => {
  try {
    res.json(await Order.find({ userId: req.user.id }).sort({ createdAt: -1 }))
  } catch (err) {
    next(err)
  }
})

router.get('/', verifyToken, verifyStaff, async (req, res, next) => {
  try {
    const filter = {}
    if (typeof req.query.status === 'string') filter.status = req.query.status
    res.json(await Order.find(filter).sort({ createdAt: -1 }).limit(200).populate('userId', 'email name'))
  } catch (err) {
    next(err)
  }
})

router.get('/:id', verifyToken, async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
    if (!order) return res.status(404).json({ message: 'Order not found' })
    if (String(order.userId) !== req.user.id && !['staff', 'admin'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Forbidden' })
    }
    res.json(order)
  } catch (err) {
    next(err)
  }
})

// ponytail: cancel flips status only — Stripe refund for paid orders is a manual step in the dashboard for now
router.post('/:id/cancel', verifyToken, async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
    if (!order) return res.status(404).json({ message: 'Order not found' })
    if (String(order.userId) !== req.user.id) return res.status(403).json({ message: 'Forbidden' })
    if (!['pending_payment', 'paid'].includes(order.status)) {
      return res.status(400).json({ message: 'This order can no longer be cancelled' })
    }
    order.status = 'cancelled'
    await order.save()
    res.json(order)
  } catch (err) {
    next(err)
  }
})

const statusSchema = z.object({
  status: z.enum(['pending_payment', 'paid', 'preparing', 'ready', 'out_for_delivery', 'completed', 'cancelled']),
})

router.patch('/:id/status', verifyToken, verifyStaff, validate(statusSchema), async (req, res, next) => {
  try {
    const order = await Order.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true })
    if (!order) return res.status(404).json({ message: 'Order not found' })
    res.json(order)
  } catch (err) {
    next(err)
  }
})

export default router
