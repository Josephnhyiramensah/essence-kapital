const express = require('express')
const { body } = require('express-validator')
const jwt = require('jsonwebtoken')
const router = express.Router()

const { protect, authorize } = require('../../middleware/auth')
const { checkPermission } = require('../../middleware/acl')
const {
  login,
  getMe,
  getAllUsers,
  createUser,
  updateUser,
  deleteUser,
  deactivateUser,
  authLimiter,
  forgotPasswordLimiter,
  forgotPassword,
  resetPassword,
} = require('./account.controller')

const Account = require('./account.model')

// ── PUBLIC: Register ───────────────────────────────────────────────────────────
router.post('/register', async function (req, res) {
  try {
    const { name, email, phone, password } = req.body

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email and password are required',
      })
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 8 characters',
      })
    }

    const existing = await Account.findOne({ email: email.toLowerCase().trim() })
    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email already exists',
      })
    }

    const user = await Account.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      phone: phone || '',
      password,
      role: 'customer',
      is_active: true,
      login_attempts: 0,
    })

    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    )

    return res.status(201).json({
      success: true,
      token,
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    })
  } catch (err) {
    console.error('Register error:', err.message)
    return res.status(500).json({
      success: false,
      message: err.message || 'Registration failed',
    })
  }
})

// ── PUBLIC: Login ──────────────────────────────────────────────────────────────
router.post(
  '/login',
  authLimiter,
  [
    body('email').isEmail().withMessage('Please provide a valid email'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  login
)


// ── PUBLIC: Forgot Password ───────────────────────────────────────────────────
router.post(
  '/forgot-password',
  forgotPasswordLimiter,
  [
    body('email').isEmail().withMessage('Please provide a valid email'),
  ],
  forgotPassword
)

// ── PUBLIC: Reset Password ────────────────────────────────────────────────────
router.post(
  '/reset-password/:token',
  [
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  ],
  resetPassword
)


// ── PROTECTED: Get current user ────────────────────────────────────────────────
router.get('/me', protect, getMe)

// ── PROTECTED: Get all users ───────────────────────────────────────────────────
router.get(
  '/users',
  protect,
  checkPermission('users', 'read'),
  getAllUsers
)

// ── PROTECTED: Create user (admin only) ───────────────────────────────────────
router.post(
  '/users',
  protect,
  checkPermission('users', 'create'),
  [
    body('name').notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email required'),
    body('password').isLength({ min: 8 }).withMessage('Min 8 characters'),
    body('role').isIn(['staff', 'admin', 'superadmin']).withMessage('Invalid role'),
  ],
  createUser
)

// ── PROTECTED: Update user ─────────────────────────────────────────────────────
router.patch(
  '/users/:id',
  protect,
  checkPermission('users', 'update'),
  updateUser
)

// ── PROTECTED: Deactivate user ─────────────────────────────────────────────────
router.patch(
  '/users/:id/deactivate',
  protect,
  checkPermission('users', 'deactivate'),
  deactivateUser
)

// ── PROTECTED: Delete user ─────────────────────────────────────────────────────
router.delete(
  '/users/:id',
  protect,
  checkPermission('users', 'delete'),
  deleteUser
)

module.exports = router