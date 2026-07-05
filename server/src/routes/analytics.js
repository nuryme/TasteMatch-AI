import { Router } from 'express'
import { verifyToken } from '../middleware/verifyToken.js'
import { verifyAdmin } from '../middleware/verifyAdmin.js'
import { getSummary, getTopItems, getPeakHours } from '../services/analytics.service.js'

const router = Router()
router.use(verifyToken, verifyAdmin)

const validRange = (range) => (['today', '7d', '30d'].includes(range) ? range : 'today')

router.get('/summary', async (req, res, next) => {
  try {
    res.json(await getSummary(validRange(req.query.range)))
  } catch (err) {
    next(err)
  }
})

router.get('/top-items', async (req, res, next) => {
  try {
    res.json(await getTopItems(validRange(req.query.range)))
  } catch (err) {
    next(err)
  }
})

router.get('/peak-hours', async (req, res, next) => {
  try {
    res.json(await getPeakHours(validRange(req.query.range)))
  } catch (err) {
    next(err)
  }
})

export default router
