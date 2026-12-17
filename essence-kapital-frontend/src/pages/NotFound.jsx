import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Helmet } from 'react-helmet-async'
import { MdArrowForward, MdHome } from 'react-icons/md'

export default function NotFound() {
  return (
    <>
      <Helmet><title>404 — Page Not Found | Essence Kapital</title><meta name="robots" content="noindex" /></Helmet>
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="text-center max-w-lg">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', damping: 15 }}
          >
            <div className="text-[120px] font-black text-primary leading-none mb-4">
              404
            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <h2 className="text-2xl font-black text-dark mb-3">
              Page Not Found
            </h2>
            <p className="text-gray-400 mb-8 leading-relaxed">
              The page you are looking for doesn't exist or has been moved.
              Let's get you back on track.
            </p>
            <div className="flex gap-3 justify-center flex-wrap">
              <Link to="/">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.97 }}
                  className="btn-primary flex items-center gap-2"
                >
                  <MdHome size={18} />
                  Go Home
                </motion.button>
              </Link>
              <Link to="/contact">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.97 }}
                  className="btn-outline flex items-center gap-2"
                >
                  Contact Us
                  <MdArrowForward size={18} />
                </motion.button>
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </>
  )
}