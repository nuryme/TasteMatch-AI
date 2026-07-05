import { Router } from 'express'
import { z } from 'zod'
import Settings from '../models/Settings.js'
import { verifyToken } from '../middleware/verifyToken.js'
import { verifyAdmin } from '../middleware/verifyAdmin.js'
import { validate } from '../middleware/validate.js'
import { getSettings } from '../services/settings.service.js'

const router = Router()

router.get('/public', async (req, res, next) => {
  try {
    const settings = await getSettings()
    const { aiEnabled, highlightPopular, highlightChefsPicks, highlightSeasonal, deliveryFee, minDeliveryOrder, openingHours } =
      settings
    res.json({ aiEnabled, highlightPopular, highlightChefsPicks, highlightSeasonal, deliveryFee, minDeliveryOrder, openingHours })
  } catch (err) {
    next(err)
  }
})

router.get('/', verifyToken, verifyAdmin, async (req, res, next) => {
  try {
    res.json(await getSettings())
  } catch (err) {
    next(err)
  }
})

const settingsSchema = z.object({
  aiEnabled: z.boolean().optional(),
  aiRules: z.string().optional(),
  highlightPopular: z.boolean().optional(),
  highlightChefsPicks: z.boolean().optional(),
  highlightSeasonal: z.boolean().optional(),
  deliveryFee: z.number().nonnegative().optional(),
  minDeliveryOrder: z.number().nonnegative().optional(),
  openingHours: z.record(z.string(), z.any()).optional(),
  reservationSlots: z.record(z.string(), z.any()).optional(),
})

router.patch('/', verifyToken, verifyAdmin, validate(settingsSchema), async (req, res, next) => {
  try {
    const updated = await Settings.findOneAndUpdate({}, { $set: req.body }, { new: true, upsert: true, setDefaultsOnInsert: true })
    res.json(updated)
  } catch (err) {
    next(err)
  }
})

export default router
