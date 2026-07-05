import { Router } from 'express'
import jwt from 'jsonwebtoken'
import { adminAuth } from '../config/firebase.js'
import User from '../models/User.js'
import { verifyToken } from '../middleware/verifyToken.js'

const router = Router()
const isProd = process.env.NODE_ENV === 'production'
const cookieOpts = {
  httpOnly: true,
  secure: isProd,
  sameSite: isProd ? 'none' : 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000,
}

router.post('/jwt', async (req, res, next) => {
  const { idToken, referralCode } = req.body || {}
  if (!idToken) return res.status(400).json({ message: 'idToken required' })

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
    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
      expiresIn: '7d',
    })
    res.cookie('token', token, cookieOpts).json(user)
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

export default router
