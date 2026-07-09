import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import cookieParser from 'cookie-parser'
import { connectDB } from './config/db.js'
import { errorHandler } from './middleware/errorHandler.js'
import authRoutes from './routes/auth.js'
import categoryRoutes from './routes/categories.js'
import menuRoutes from './routes/menu.js'
import orderRoutes from './routes/orders.js'
import paymentsRoutes from './routes/payments.js'
import aiRoutes from './routes/ai.js'
import reservationRoutes from './routes/reservations.js'
import reviewRoutes from './routes/reviews.js'
import couponRoutes from './routes/coupons.js'
import loyaltyRoutes from './routes/loyalty.js'
import analyticsRoutes from './routes/analytics.js'
import settingsRoutes from './routes/settings.js'

const app = express()

app.use(helmet())
// trim a trailing slash defensively — a stray "/" on CLIENT_URL breaks exact-origin matching in browsers
const clientOrigin = (process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/+$/, '')
app.use(cors({ origin: clientOrigin, credentials: true }))
app.use(cookieParser())
// webhook needs the raw body for Stripe signature verification, so it's mounted before express.json()
app.use('/api/payments', paymentsRoutes)
app.use(express.json())

// connect lazily on first request so the server boots without a DB (and per serverless invocation)
app.use(async (req, res, next) => {
  try {
    await connectDB()
    next()
  } catch (err) {
    next(err)
  }
})

app.get('/api/health', (req, res) => res.json({ status: 'ok', uptime: process.uptime() }))

app.use('/api/auth', authRoutes)
app.use('/api/categories', categoryRoutes)
app.use('/api/menu', menuRoutes)
app.use('/api/orders', orderRoutes)
app.use('/api/ai', aiRoutes)
app.use('/api/reservations', reservationRoutes)
app.use('/api/reviews', reviewRoutes)
app.use('/api/coupons', couponRoutes)
app.use('/api/loyalty', loyaltyRoutes)
app.use('/api/analytics', analyticsRoutes)
app.use('/api/settings', settingsRoutes)

app.use(errorHandler)

export default app
