import { Router } from 'express'
import mongoose from 'mongoose'
import { z } from 'zod'
import Review from '../models/Review.js'
import Order from '../models/Order.js'
import MenuItem from '../models/MenuItem.js'
import { verifyToken } from '../middleware/verifyToken.js'
import { verifyAdmin } from '../middleware/verifyAdmin.js'
import { validate } from '../middleware/validate.js'

const router = Router()

async function recomputeStats(menuItemId) {
  if (!menuItemId) return
  const [stats] = await Review.aggregate([
    { $match: { menuItemId: new mongoose.Types.ObjectId(menuItemId), isApproved: true } },
    { $group: { _id: null, avgRating: { $avg: '$rating' }, reviewCount: { $sum: 1 } } },
  ])
  await MenuItem.findByIdAndUpdate(menuItemId, {
    'stats.avgRating': stats?.avgRating || 0,
    'stats.reviewCount': stats?.reviewCount || 0,
  })
}

const createReviewSchema = z.object({
  orderId: z.string().min(1),
  menuItemId: z.string().min(1).nullable().optional(),
  rating: z.number().int().min(1).max(5),
  text: z.string().optional(),
})

router.post('/', verifyToken, validate(createReviewSchema), async (req, res, next) => {
  try {
    const { orderId, menuItemId, rating, text } = req.body
    const order = await Order.findById(orderId)
    if (!order || String(order.userId) !== req.user.id || order.status !== 'completed') {
      return res.status(403).json({ message: 'You can only review items from your completed orders.' })
    }
    if (menuItemId && !order.items.some((i) => String(i.menuItemId) === menuItemId)) {
      return res.status(400).json({ message: 'That item was not part of this order.' })
    }
    const existing = await Review.findOne({ orderId, menuItemId: menuItemId || null, userId: req.user.id })
    if (existing) return res.status(409).json({ message: 'You already reviewed this.' })

    const review = await Review.create({
      userId: req.user.id,
      menuItemId: menuItemId || null,
      orderId,
      rating,
      text,
    })
    await recomputeStats(menuItemId)
    res.status(201).json(review)
  } catch (err) {
    next(err)
  }
})

router.get('/', async (req, res, next) => {
  try {
    const { itemId } = req.query
    const filter = { isApproved: true }
    // itemId given -> reviews for that dish only; omitted -> every approved review (e.g. homepage highlights)
    if (typeof itemId === 'string' && itemId) filter.menuItemId = itemId
    res.json(await Review.find(filter).sort({ createdAt: -1 }).limit(100).populate('userId', 'name'))
  } catch (err) {
    next(err)
  }
})

router.get('/admin', verifyToken, verifyAdmin, async (req, res, next) => {
  try {
    res.json(
      await Review.find({})
        .sort({ createdAt: -1 })
        .limit(200)
        .populate('userId', 'name email')
        .populate('menuItemId', 'name'),
    )
  } catch (err) {
    next(err)
  }
})

router.patch(
  '/:id/approve',
  verifyToken,
  verifyAdmin,
  validate(z.object({ isApproved: z.boolean() })),
  async (req, res, next) => {
    try {
      const review = await Review.findByIdAndUpdate(req.params.id, { isApproved: req.body.isApproved }, { new: true })
      if (!review) return res.status(404).json({ message: 'Review not found' })
      await recomputeStats(review.menuItemId)
      res.json(review)
    } catch (err) {
      next(err)
    }
  },
)

export default router
