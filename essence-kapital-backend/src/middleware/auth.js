const jwt = require('jsonwebtoken')
const Account = require('../modules/accounts/account.model')

exports.protect = async function (req, res, next) {
  try {
    let token

    // Check Authorization header
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1]
    }

    // Also check query param (for PDF downloads)
    if (!token && req.query.token) {
      token = req.query.token
    }

    if (!token) {
      return res.status(401).json({ success: false, message: 'Not authorised — please log in' })
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    // Get user from DB
    const user = await Account.findById(decoded.id).select('-password')

    if (!user) {
      return res.status(401).json({ success: false, message: 'User no longer exists' })
    }

    if (!user.is_active) {
      return res.status(401).json({ success: false, message: 'Your account has been deactivated' })
    }

    req.user = user
    next()
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Not authorised — please log in' })
  }
}

exports.authorize = function (...roles) {
  return function (req, res, next) {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to perform this action',
      })
    }
    next()
  }
}