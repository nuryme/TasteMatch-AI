import jwt from 'jsonwebtoken'

export function verifyToken(req, res, next) {
  try {
    req.user = jwt.verify(req.cookies.token, process.env.JWT_SECRET)
    next()
  } catch {
    res.status(401).json({ message: 'Unauthorized' })
  }
}

export function optionalAuth(req, res, next) {
  try {
    req.user = jwt.verify(req.cookies.token, process.env.JWT_SECRET)
  } catch {
    req.user = null
  }
  next()
}
