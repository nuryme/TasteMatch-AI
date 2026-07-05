import rateLimit, { ipKeyGenerator } from 'express-rate-limit'

const byForwardedIp = (req) => ipKeyGenerator((req.headers['x-forwarded-for'] || req.ip || '').split(',')[0].trim())

export const aiRateLimit = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  keyGenerator: byForwardedIp,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many AI requests, please try again shortly.' },
})

export const authRateLimit = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  keyGenerator: byForwardedIp,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many auth requests, please try again shortly.' },
})
