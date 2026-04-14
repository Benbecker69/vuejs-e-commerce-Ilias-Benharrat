function notFound(req, res, _next) {
  res.status(404).json({ success: false, message: `Route not found: ${req.originalUrl}` })
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, _req, res, _next) {
  const status = err.status || err.statusCode || 500

  if (err.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      message: 'Validation error',
      errors: Object.values(err.errors || {}).map((e) => e.message),
    })
  }

  if (err.name === 'CastError') {
    return res.status(400).json({ success: false, message: `Invalid ${err.path}: ${err.value}` })
  }

  if (err.code === 11000) {
    return res.status(409).json({ success: false, message: 'Duplicate key', fields: err.keyValue })
  }

  if (status >= 500) {
    console.error('[error]', err)
  }

  res.status(status).json({
    success: false,
    message: err.message || 'Internal server error',
  })
}

module.exports = { notFound, errorHandler }
