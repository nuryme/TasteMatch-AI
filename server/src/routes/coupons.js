import { Router } from 'express'
import { z } from 'zod'
import Coupon from '../models/Coupon.js'
import { verifyToken } from '../middleware/verifyToken.js'
import { verifyAdmin } from '../middleware/verifyAdmin.js'
import { validate } from '../middleware/validate.js'
import { validateCoupon } from '../services/coupons.service.js'

const router = Router()

router.post(
  '/validate',
  verifyToken,
  validate(z.object({ code: z.string().min(1), subtotal: z.number().nonnegative() })),
  async (req, res, next) => {
    try {
      res.json(await validateCoupon(req.body.code, req.body.subtotal))
    } catch (err) {
      next(err)
    }
  },
)

router.get('/', verifyToken, verifyAdmin, async (req, res, next) => {
  try {
    res.json(await Coupon.find({}).sort({ _id: -1 }))
  } catch (err) {
    next(err)
  }
})

const couponSchema = z.object({
  code: z.string().min(1),
  type: z.enum(['percent', 'fixed']),
  value: z.number().positive(),
  minOrder: z.number().nonnegative().optional(),
  maxUses: z.number().int().positive().optional(),
  expiresAt: z.string().optional(),
  isActive: z.boolean().optional(),
})

router.post('/', verifyToken, verifyAdmin, validate(couponSchema), async (req, res, next) => {
  try {
    const coupon = await Coupon.create({ ...req.body, code: req.body.code.toUpperCase() })
    res.status(201).json(coupon)
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: 'Coupon code already exists' })
    next(err)
  }
})

router.patch('/:id', verifyToken, verifyAdmin, validate(couponSchema.partial()), async (req, res, next) => {
  try {
    const body = { ...req.body }
    if (body.code) body.code = body.code.toUpperCase()
    const coupon = await Coupon.findByIdAndUpdate(req.params.id, body, { new: true })
    if (!coupon) return res.status(404).json({ message: 'Coupon not found' })
    res.json(coupon)
  } catch (err) {
    next(err)
  }
})

router.delete('/:id', verifyToken, verifyAdmin, async (req, res, next) => {
  try {
    const coupon = await Coupon.findByIdAndDelete(req.params.id)
    if (!coupon) return res.status(404).json({ message: 'Coupon not found' })
    res.json({ message: 'Deleted' })
  } catch (err) {
    next(err)
  }
})

export default router
