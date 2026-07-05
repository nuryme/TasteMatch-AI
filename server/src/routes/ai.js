import { Router } from 'express'
import { z } from 'zod'
import { verifyToken } from '../middleware/verifyToken.js'
import { verifyAdmin } from '../middleware/verifyAdmin.js'
import { aiRateLimit } from '../middleware/rateLimit.js'
import { validate } from '../middleware/validate.js'
import * as gemini from '../services/gemini.service.js'
import User from '../models/User.js'
import AiCache from '../models/AiCache.js'

const router = Router()

// registered before the rate limiter below so admin cache-clear never counts against the /ai quota
router.delete('/cache', verifyToken, verifyAdmin, async (req, res, next) => {
  try {
    const { deletedCount } = await AiCache.deleteMany({})
    res.json({ deletedCount })
  } catch (err) {
    next(err)
  }
})

router.use(aiRateLimit)

const recommendBody = z.object({
  craving: z.string().optional(),
  spiceLevel: z.number().min(0).max(3).optional(),
  budget: z.number().positive().optional(),
  mealType: z.string().optional(),
  healthGoals: z.array(z.string()).optional(),
  allergies: z.array(z.string()).optional(),
})

router.post('/recommend', validate(recommendBody), async (req, res, next) => {
  try {
    res.json(await gemini.recommend(req.body))
  } catch (err) {
    next(err)
  }
})

router.post('/search', validate(z.object({ query: z.string().min(1) })), async (req, res, next) => {
  try {
    res.json(await gemini.search(req.body))
  } catch (err) {
    next(err)
  }
})

router.get('/upsell/:menuItemId', async (req, res, next) => {
  try {
    res.json(await gemini.upsell(req.params.menuItemId))
  } catch (err) {
    next(err)
  }
})

router.get('/review-summary', async (req, res, next) => {
  try {
    const { itemId } = req.query
    if (!itemId) return res.status(400).json({ message: 'itemId is required' })
    res.json((await gemini.reviewSummary(itemId)) || {})
  } catch (err) {
    next(err)
  }
})

router.get('/home-recommendation', verifyToken, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id)
    if (!user) return res.status(404).json({ message: 'User not found' })
    res.json((await gemini.homeRecommendation(user)) || {})
  } catch (err) {
    next(err)
  }
})

export default router
