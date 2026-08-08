require('dotenv').config()
const mongoose = require('mongoose')
const User = require('./src/modules/accounts/account.model')

// ─────────────────────────────────────────────
// EDIT THIS — the email you registered/logged in with
// ─────────────────────────────────────────────
const TARGET_EMAIL = 'origkmensah304@gmail.com'
// ─────────────────────────────────────────────

async function makeSuperadmin() {
  try {
    await mongoose.connect(process.env.MONGODB_URI)
    console.log('✅ Connected to database\n')

    // First, prove data actually exists
    const allUsers = await User.find().select('name email role is_active')
    console.log('👥 Found ' + allUsers.length + ' total user(s) in the database:\n')
    allUsers.forEach(function (u, i) {
      console.log('  ' + (i + 1) + '. ' + u.name + ' — ' + u.email + ' — ' + u.role)
    })
    console.log('')

    // Now find and promote the target account
    const user = await User.findOne({ email: TARGET_EMAIL.toLowerCase().trim() })

    if (!user) {
      console.log('❌ No account found with email: ' + TARGET_EMAIL)
      console.log('   Double check the email above matches exactly what you registered with.')
      process.exit(1)
    }

    console.log('🎯 Found target account:')
    console.log('   Name:  ' + user.name)
    console.log('   Email: ' + user.email)
    console.log('   Current role: ' + user.role)

    user.role = 'superadmin'
    user.is_active = true
    await user.save({ validateBeforeSave: false })

    console.log('')
    console.log('🎉 Promoted successfully!')
    console.log('   ' + user.name + ' is now: superadmin')
    console.log('')
    console.log('👉 Log in at /admin/login with this email and your existing password.')

    process.exit(0)
  } catch (err) {
    console.error('❌ Failed:', err.message)
    process.exit(1)
  }
}

makeSuperadmin()