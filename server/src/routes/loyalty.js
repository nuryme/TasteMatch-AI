import { Router } from 'express'
import User from '../models/User.js'
import LoyaltyTransaction from '../models/LoyaltyTransaction.js'
import Coupon from '../models/Coupon.js'
import { verifyToken } from '../middleware/verifyToken.js'
import { generateCouponCode } from '../utils/couponCode.js'

const router = Router()

router.get('/mine', verifyToken, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id)
    if (!user) return res.status(404).json({ message: 'User not found' })
    const history = await LoyaltyTransaction.find({ userId: req.user.id }).sort({ createdAt: -1 }).limit(50)
    res.json({ points: user.loyaltyPoints, history })
  } catch (err) {
    next(err)
  }
})

router.post('/redeem', verifyToken, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id)
    if (!user) return res.status(404).json({ message: 'User not found' })
    if (user.loyaltyPoints < 100) {
      return res.status(400).json({ message: 'You need at least 100 points to redeem.' })
    }

    user.loyaltyPoints -= 100
    await user.save()

    const coupon = await Coupon.create({
      code: generateCouponCode('LOYALTY'),
      type: 'fixed',
      value: 5,
      maxUses: 1,
      expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
      source: 'loyalty',
    })
    await LoyaltyTransaction.create({
      userId: req.user.id,
      type: 'redeem',
      points: -100,
      note: `Redeemed for coupon ${coupon.code}`,
    })

    res.status(201).json(coupon)
  } catch (err) {
    next(err)
  }
})

export default router
