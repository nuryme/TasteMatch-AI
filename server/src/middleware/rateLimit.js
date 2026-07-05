import rateLimit, { ipKeyGenerator } from 'express-rate-limit'

export const aiRateLimit = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  keyGenerator: (req) => ipKeyGenerator((req.headers['x-forwarded-for'] || req.ip || '').split(',')[0].trim()),
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many AI requests, please try again shortly.' },
})
