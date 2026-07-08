export function verifyStaff(req, res, next) {
  if (req.user?.role === 'staff' || req.user?.role === 'admin') return next()
  res.status(403).json({ message: 'Forbidden' })
}
