require('dotenv').config()
const mongoose = require('mongoose')
const User = require('./src/modules/accounts/account.model')
// ─────────────────────────────────────────────
// EDIT THESE 3 VALUES BEFORE RUNNING
// ─────────────────────────────────────────────
const ADMIN_NAME = 'Mike William Mensah'
const ADMIN_EMAIL = 'essencekapital39@gmail.com'
const ADMIN_PASSWORD = '3ss3nc3kapital!'
// ─────────────────────────────────────────────

async function seedAdmin() {
  try {
    await mongoose.connect(process.env.MONGODB_URI)
    console.log('✅ Connected to database')

    const existing = await User.findOne({ email: ADMIN_EMAIL.toLowerCase().trim() })

    if (existing) {
      console.log('⚠️  A user with this email already exists:')
      console.log('   Name:', existing.name)
      console.log('   Role:', existing.role)
      console.log('   Nothing created. Exiting.')
      process.exit(0)
    }

    const admin = await User.create({
      name: ADMIN_NAME,
      email: ADMIN_EMAIL.toLowerCase().trim(),
      password: ADMIN_PASSWORD,
      role: 'superadmin',
      is_active: true,
    })

    console.log('🎉 Superadmin created successfully!')
    console.log('   Name:', admin.name)
    console.log('   Email:', admin.email)
    console.log('   Role:', admin.role)
    console.log('')
    console.log('👉 You can now log in at /admin/login with this email and the password you set in this script.')

    process.exit(0)
  } catch (err) {
    console.error('❌ Failed to create admin:', err.message)
    process.exit(1)
  }
}

seedAdmin()