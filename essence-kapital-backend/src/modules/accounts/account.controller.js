const jwt = require('jsonwebtoken')
const crypto = require('crypto')
const rateLimit = require('express-rate-limit')
const { validationResult } = require('express-validator')
const User = require('./account.model')
const { sendEmail, resetPasswordTemplate } = require('../../config/email')

function signToken(id) {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  })
}

// Rate limiter for login route
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: {
    success: false,
    message: 'Too many login attempts. Please try again in 15 minutes.',
  },
  standardHeaders: true,
  legacyHeaders: false,
})

// Rate limiter for forgot-password (prevent spam/abuse)
const forgotPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: {
    success: false,
    message: 'Too many reset requests. Please try again in 15 minutes.',
  },
  standardHeaders: true,
  legacyHeaders: false,
})

// ── POST /api/v1/auth/login ───────────────────────────────────────────────────
async function login(req, res, next) {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() })
    }

    const { email, password } = req.body

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password')

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      })
    }

    // Check if account is locked
    if (user.lock_until && user.lock_until > Date.now()) {
      const minutes = Math.ceil((user.lock_until - Date.now()) / 60000)
      return res.status(429).json({
        success: false,
        message: 'Too many failed attempts. Try again in ' + minutes + ' minutes.',
      })
    }

    // Check password
    const isMatch = await user.matchPassword(password)
    if (!isMatch) {
      // Increment login attempts
      user.login_attempts = (user.login_attempts || 0) + 1
      if (user.login_attempts >= 5) {
        user.lock_until = new Date(Date.now() + 15 * 60 * 1000)
      }
      await user.save({ validateBeforeSave: false })
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      })
    }

    // Check if active
    if (!user.is_active) {
      return res.status(403).json({
        success: false,
        message: 'Your account has been deactivated. Contact the superadmin.',
      })
    }

    // Reset login attempts on success
    user.login_attempts = 0
    user.lock_until = null
    user.last_login = new Date()
    await user.save({ validateBeforeSave: false })

    const token = signToken(user._id)

    return res.json({
      success: true,
      token,
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar_url: user.avatar_url,
      },
    })
  } catch (err) {
    next(err)
  }
}

// ── GET /api/v1/auth/me ───────────────────────────────────────────────────────
async function getMe(req, res) {
  return res.json({ success: true, data: req.user })
}

// ── GET /api/v1/auth/users ────────────────────────────────────────────────────
async function getAllUsers(req, res, next) {
  try {
    const users = await User.find().sort({ createdAt: -1 })
    return res.json({ success: true, count: users.length, data: users })
  } catch (err) {
    next(err)
  }
}

// ── POST /api/v1/auth/users ───────────────────────────────────────────────────
async function createUser(req, res, next) {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() })
    }

    // Only superadmin can create another superadmin
    if (req.body.role === 'superadmin' && req.user.role !== 'superadmin') {
      return res.status(403).json({
        success: false,
        message: 'Only a superadmin can create another superadmin account',
      })
    }

    // Enforce team member limit
    if (req.body.role !== 'superadmin' && req.body.role !== 'customer') {
      const CompanyProfile = require('../settings_site/settings.model')
      const settings = await CompanyProfile.findOne()
      const maxAllowed = settings ? settings.max_team_members : 4

      const currentCount = await User.countDocuments({
        role: { $in: ['staff', 'admin'] },
      })

      if (currentCount >= maxAllowed) {
        return res.status(400).json({
          success: false,
          message: 'Team limit reached (' + maxAllowed + ' members). Go to Settings to increase the limit.',
        })
      }
    }

    const user = await User.create(req.body)
    return res.status(201).json({ success: true, data: user })
  } catch (err) {
    next(err)
  }
}

// ── PATCH /api/v1/auth/users/:id ─────────────────────────────────────────────
async function updateUser(req, res, next) {
  try {
    delete req.body.password

    const user = await User.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    )

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' })
    }

    return res.json({ success: true, data: user })
  } catch (err) {
    next(err)
  }
}

// ── PATCH /api/v1/auth/users/:id/deactivate ───────────────────────────────────
async function deactivateUser(req, res, next) {
  try {
    if (req.user._id.toString() === req.params.id) {
      return res.status(400).json({
        success: false,
        message: 'You cannot deactivate your own account',
      })
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { is_active: false },
      { new: true }
    )

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' })
    }

    return res.json({
      success: true,
      message: user.name + ' has been deactivated',
      data: user,
    })
  } catch (err) {
    next(err)
  }
}

// ── DELETE /api/v1/auth/users/:id ─────────────────────────────────────────────
async function deleteUser(req, res, next) {
  try {
    if (req.user._id.toString() === req.params.id) {
      return res.status(400).json({
        success: false,
        message: 'You cannot delete your own account',
      })
    }

    const user = await User.findByIdAndDelete(req.params.id)

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' })
    }

    return res.json({ success: true, message: 'User permanently deleted' })
  } catch (err) {
    next(err)
  }
}

// ── POST /api/v1/auth/forgot-password ─────────────────────────────────────────
async function forgotPassword(req, res, next) {
  try {
    const { email } = req.body

    if (!email) {
      return res.status(400).json({ success: false, message: 'Email is required' })
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() })

    // IMPORTANT: always return success, even if user not found.
    // This prevents attackers from discovering which emails are registered.
    if (!user) {
      return res.json({
        success: true,
        message: 'If an account exists with that email, a reset link has been sent.',
      })
    }

    // Generate a random raw token, store only its SHA-256 hash
    const rawToken = crypto.randomBytes(32).toString('hex')
    const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex')

    user.reset_password_token = hashedToken
    user.reset_password_expires = new Date(Date.now() + 60 * 60 * 1000) // 1 hour
    await user.save({ validateBeforeSave: false })

    const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173'
    const resetUrl = clientUrl + '/reset-password/' + rawToken

    await sendEmail({
      to: user.email,
      subject: 'Reset Your Password — Essence Kapital',
      html: resetPasswordTemplate(user.name, resetUrl),
    })

    return res.json({
      success: true,
      message: 'If an account exists with that email, a reset link has been sent.',
    })
  } catch (err) {
    next(err)
  }
}

// ── POST /api/v1/auth/reset-password/:token ───────────────────────────────────
async function resetPassword(req, res, next) {
  try {
    const { token } = req.params
    const { password } = req.body

    if (!password || password.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 8 characters',
      })
    }

    const hashedToken = crypto.createHash('sha256').update(token).digest('hex')

    const user = await User.findOne({
      reset_password_token: hashedToken,
      reset_password_expires: { $gt: Date.now() },
    }).select('+reset_password_token +reset_password_expires')

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'This reset link is invalid or has expired. Please request a new one.',
      })
    }

    user.password = password
    user.reset_password_token = undefined
    user.reset_password_expires = undefined
    user.login_attempts = 0
    user.lock_until = null
    await user.save()

    return res.json({
      success: true,
      message: 'Password reset successfully. You can now log in.',
    })
  } catch (err) {
    next(err)
  }
}

module.exports = {
  login,
  getMe,
  getAllUsers,
  createUser,
  updateUser,
  deactivateUser,
  deleteUser,
  authLimiter,
  forgotPasswordLimiter,
  forgotPassword,
  resetPassword,
}