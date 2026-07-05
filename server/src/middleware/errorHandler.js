export function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
  const status = err.status || 500
  if (status >= 500) console.error(err)
  res.status(status).json({ message: status >= 500 ? 'Something went wrong' : err.message })
}
