import { Router } from 'express'
import jwt from 'jsonwebtoken'
import { z } from 'zod'
import { adminAuth } from '../config/firebase.js'
import User from '../models/User.js'
import Coupon from '../models/Coupon.js'
import { verifyToken } from '../middleware/verifyToken.js'
import { verifyAdmin } from '../middleware/verifyAdmin.js'
import { validate } from '../middleware/validate.js'
import { generateCouponCode } from '../utils/couponCode.js'
import { authRateLimit } from '../middleware/rateLimit.js'

async function issueBirthdayCoupon(user) {
  if (!user.birthday) return null
  const now = new Date()
  if (user.lastBirthdayCouponYear === now.getFullYear()) return null
  if (user.birthday.getMonth() !== now.getMonth() || user.birthday.getDate() !== now.getDate()) return null

  user.lastBirthdayCouponYear = now.getFullYear()
  await user.save()
  const coupon = await Coupon.create({
    code: generateCouponCode('BDAY'),
    type: 'fixed',
    value: 5,
    maxUses: 1,
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    source: 'birthday',
  })
  return coupon.code
}

const router = Router()
router.use(authRateLimit)
const isProd = process.env.NODE_ENV === 'production'
const SESSION_MS = 5 * 60 * 60 * 1000 // re-minted on every page load (see AuthProvider), so 5h is just the idle ceiling
const cookieOpts = {
  httpOnly: true,
  secure: isProd,
  sameSite: isProd ? 'none' : 'strict',
  maxAge: SESSION_MS,
}

const jwtBodySchema = z.object({ idToken: z.string().min(1), referralCode: z.string().optional() })

router.post('/jwt', validate(jwtBodySchema), async (req, res, next) => {
  const { idToken, referralCode } = req.body

  let decoded
  try {
    decoded = await adminAuth.verifyIdToken(idToken)
  } catch {
    return res.status(401).json({ message: 'Invalid Firebase token' })
  }

  try {
    let user = await User.findOne({ email: decoded.email })
    if (!user) {
      const validReferral = referralCode && (await User.exists({ referralCode }))
      user = await User.create({
        email: decoded.email,
        name: decoded.name,
        photoURL: decoded.picture,
        referredBy: validReferral ? referralCode : undefined,
      })
    }
    // single-owner rule: only ADMIN_EMAIL is ever admin, everyone else customer/staff
    const isOwner = user.email === process.env.ADMIN_EMAIL?.toLowerCase()
    if (isOwner && user.role !== 'admin') {
      user.role = 'admin'
      await user.save()
    } else if (!isOwner && user.role === 'admin') {
      user.role = 'customer'
      await user.save()
    }
    const birthdayCoupon = await issueBirthdayCoupon(user)
    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
      algorithm: 'HS256',
      expiresIn: SESSION_MS / 1000,
    })
    res.cookie('token', token, cookieOpts).json({ ...user.toObject(), birthdayCoupon })
  } catch (err) {
    next(err)
  }
})

router.post('/logout', (req, res) => {
  res.clearCookie('token', { ...cookieOpts, maxAge: undefined }).json({ message: 'Logged out' })
})

router.get('/me', verifyToken, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id)
    if (!user) return res.status(404).json({ message: 'User not found' })
    res.json(user)
  } catch (err) {
    next(err)
  }
})

const meSchema = z.object({
  allergies: z.array(z.string()).optional(),
  favorites: z.array(z.string()).optional(),
  name: z.string().min(1).optional(),
})

router.patch('/me', verifyToken, validate(meSchema), async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(req.user.id, req.body, { new: true })
    if (!user) return res.status(404).json({ message: 'User not found' })
    res.json(user)
  } catch (err) {
    next(err)
  }
})

// owner-only user management: promote customers to staff and back (admin is env-pinned, never assignable)
router.get('/users', verifyToken, verifyAdmin, async (req, res, next) => {
  try {
    res.json(await User.find({}, 'email name role loyaltyPoints createdAt').sort({ createdAt: -1 }).limit(500))
  } catch (err) {
    next(err)
  }
})

router.patch(
  '/users/:id/role',
  verifyToken,
  verifyAdmin,
  validate(z.object({ role: z.enum(['customer', 'staff']) })),
  async (req, res, next) => {
    try {
      const target = await User.findById(req.params.id)
      if (!target) return res.status(404).json({ message: 'User not found' })
      if (target.email === process.env.ADMIN_EMAIL?.toLowerCase()) {
        return res.status(400).json({ message: "The owner's role cannot be changed" })
      }
      target.role = req.body.role
      await target.save()
      res.json(target)
    } catch (err) {
      next(err)
    }
  },
)

export default router
