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

const app = express()

app.use(helmet())
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }))
app.use(cookieParser())
// ponytail: Stripe webhook route must be mounted with express.raw BEFORE this line (payments step)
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

app.use(errorHandler)

export default app
