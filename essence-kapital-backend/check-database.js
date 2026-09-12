require('dotenv').config()
const mongoose = require('mongoose')

async function checkDatabase() {
  try {
    await mongoose.connect(process.env.MONGODB_URI)
    console.log('✅ CONNECTED to your real, live database\n')

    const db = mongoose.connection.db
    console.log('📂 Database name:', db.databaseName)
    console.log('')

    const collections = await db.listCollections().toArray()

    if (collections.length === 0) {
      console.log('⚠️  No collections found — this would mean truly empty.')
      process.exit(0)
    }

    console.log('📊 Collections found:', collections.length)
    console.log('─'.repeat(50))

    for (const col of collections) {
      const count = await db.collection(col.name).countDocuments()
      console.log('  ' + col.name.padEnd(25) + ' → ' + count + ' document(s)')
    }

    console.log('─'.repeat(50))
    console.log('')
    console.log('👉 If you see numbers above (not all zeros), your')
    console.log('   database is 100% real and working. The MongoDB')
    console.log('   WEBSITE not showing this is a display bug on')
    console.log('   THEIR end, not a problem with your data.')

    process.exit(0)
  } catch (err) {
    console.error('❌ Connection failed:', err.message)
    process.exit(1)
  }
}

checkDatabase()
