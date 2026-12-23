const mongoose = require('mongoose')
const multer = require('multer')

const errorMiddleware = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err)
  }

  let statusCode = Number(err.statusCode || err.status) || 500
  let message = statusCode >= 500 ? 'Internal server error.' : err.message

  if (err instanceof multer.MulterError) {
    statusCode = 400
    message = err.message
  } else if (
    err instanceof mongoose.Error.ValidationError ||
    err instanceof mongoose.Error.CastError ||
    err.code === 11000 ||
    err.type === 'entity.parse.failed'
  ) {
    statusCode = 400
    message = err.code === 11000
      ? 'A profile with this value already exists.'
      : err.message
  } else if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    statusCode = 401
    message = 'Invalid or expired token.'
  }

  if (statusCode < 400 || statusCode >= 500) {
    statusCode = 500
    message = 'Internal server error.'
  }

  res.status(statusCode).json({
    success: false,
    message: message || 'Request failed.',
    data: null
  })
}

module.exports = errorMiddleware
