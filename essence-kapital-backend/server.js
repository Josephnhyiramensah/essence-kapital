require('dotenv').config()
const app = require('./src/app')
const connectDB = require('./src/config/db')

const PORT = process.env.PORT || 5000

connectDB().then(function () {
  const server = app.listen(PORT, function () {
    console.log('\n🚀  Essence Kapital API running on port ' + PORT)
    console.log('   Mode  : ' + process.env.NODE_ENV)
    console.log('   URL   : http://localhost:' + PORT + '/api/v1\n')
  })

  // ── EXTENDED TIMEOUTS for large file uploads (videos) ──
  server.timeout = 15 * 60 * 1000          // 15 min request timeout
  server.keepAliveTimeout = 15 * 60 * 1000  // 15 min keep-alive
  server.headersTimeout = (15 * 60 * 1000) + 1000  // slightly longer than keepAlive

  // Handle uncaught errors so server doesn't crash on bad uploads
  process.on('uncaughtException', function (err) {
    console.error('❌ Uncaught Exception:', err.message)
    // Don't exit — keep server alive
  })

  process.on('unhandledRejection', function (err) {
    console.error('❌ Unhandled Rejection:', err.message || err)
    // Don't exit — keep server alive
  })

  // Graceful shutdown on Ctrl+C
  process.on('SIGTERM', function () {
    console.log('\n👋 SIGTERM received — shutting down gracefully...')
    server.close(function () {
      console.log('✅ Server closed')
      process.exit(0)
    })
  })
}).catch(function (err) {
  console.error('❌ Failed to connect to database:', err.message)
  process.exit(1)
})