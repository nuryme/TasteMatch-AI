import { Router } from 'express'
import jwt from 'jsonwebtoken'
import { z } from 'zod'
import Reservation from '../models/Reservation.js'
import { verifyToken } from '../middleware/verifyToken.js'
import { verifyAdmin } from '../middleware/verifyAdmin.js'
import { validate } from '../middleware/validate.js'
import { getSettings } from '../services/settings.service.js'

const router = Router()

const ACTIVE_STATUSES = ['pending', 'confirmed', 'seated']

function optionalAuth(req, res, next) {
  try {
    req.user = jwt.verify(req.cookies.token, process.env.JWT_SECRET)
  } catch {
    req.user = null
  }
  next()
}

function generateSlots(startTime, endTime, intervalMinutes) {
  const toMinutes = (t) => {
    const [h, m] = t.split(':').map(Number)
    return h * 60 + m
  }
  const toTime = (mins) => `${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`
  const slots = []
  for (let m = toMinutes(startTime); m <= toMinutes(endTime); m += intervalMinutes) slots.push(toTime(m))
  return slots
}

router.get('/slots', async (req, res, next) => {
  try {
    const { date } = req.query
    if (!date) return res.status(400).json({ message: 'date is required' })

    const settings = await getSettings()
    const { startTime = '11:00', endTime = '22:00', intervalMinutes = 30, maxPerSlot = 8 } = settings.reservationSlots || {}
    const slots = generateSlots(startTime, endTime, intervalMinutes)

    const counts = await Reservation.aggregate([
      { $match: { date, status: { $in: ACTIVE_STATUSES } } },
      { $group: { _id: '$time', count: { $sum: 1 } } },
    ])
    const countByTime = new Map(counts.map((c) => [c._id, c.count]))

    res.json(slots.map((time) => ({ time, available: (countByTime.get(time) || 0) < maxPerSlot })))
  } catch (err) {
    next(err)
  }
})

const reservationSchema = z.object({
  name: z.string().min(1),
  phone: z.string().min(1),
  email: z.preprocess((v) => (v === '' ? undefined : v), z.string().email().optional()),
  date: z.string().min(1),
  time: z.string().min(1),
  guests: z.number().int().positive(),
  specialRequests: z.string().optional(),
})

router.post('/', optionalAuth, validate(reservationSchema), async (req, res, next) => {
  try {
    const settings = await getSettings()
    const { maxPerSlot = 8 } = settings.reservationSlots || {}
    const count = await Reservation.countDocuments({
      date: req.body.date,
      time: req.body.time,
      status: { $in: ACTIVE_STATUSES },
    })
    if (count >= maxPerSlot) {
      return res.status(400).json({ message: 'That time is fully booked, please choose another.' })
    }

    const reservation = await Reservation.create({ ...req.body, userId: req.user?.id })
    res.status(201).json(reservation)
  } catch (err) {
    next(err)
  }
})

router.get('/mine', verifyToken, async (req, res, next) => {
  try {
    res.json(await Reservation.find({ userId: req.user.id }).sort({ date: 1, time: 1 }))
  } catch (err) {
    next(err)
  }
})

router.get('/', verifyToken, verifyAdmin, async (req, res, next) => {
  try {
    const filter = {}
    if (req.query.status) filter.status = req.query.status
    res.json(await Reservation.find(filter).sort({ date: 1, time: 1 }).limit(200))
  } catch (err) {
    next(err)
  }
})

const statusSchema = z.object({ status: z.enum(['pending', 'confirmed', 'declined', 'seated', 'no-show']) })

router.patch('/:id/status', verifyToken, verifyAdmin, validate(statusSchema), async (req, res, next) => {
  try {
    const reservation = await Reservation.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true })
    if (!reservation) return res.status(404).json({ message: 'Reservation not found' })
    res.json(reservation)
  } catch (err) {
    next(err)
  }
})

export default router
