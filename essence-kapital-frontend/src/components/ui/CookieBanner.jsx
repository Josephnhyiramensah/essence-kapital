import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { setConsent } from '../../utils/tracking'

export default function CookieBanner() {
  const [visible, setVisible] = useState(false)

  useEffect(function () {
    const consent = localStorage.getItem('ek_cookie_consent')
    if (!consent) {
      const timer = setTimeout(function () { setVisible(true) }, 1500)
      return function () { clearTimeout(timer) }
    }
  }, [])

  function accept() {
    setConsent('accepted')
    setVisible(false)
  }

  function decline() {
    setConsent('declined')
    setVisible(false)
  }

  if (!visible) return null

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 p-4">
      <div className="max-w-4xl mx-auto bg-dark text-white rounded-2xl shadow-2xl p-5 flex flex-col md:flex-row items-start md:items-center gap-4">
        <div className="flex-1">
          <p className="font-semibold mb-1">We use cookies</p>
          <p className="text-sm text-gray-300 leading-relaxed">
            We use essential cookies to run the site. With your permission we also use
            analytics and advertising cookies (Google, Meta and TikTok) to measure visits
            and the results of our adverts.{' '}
            <Link to="/cookie-policy" className="text-primary underline">
              Learn more
            </Link>
          </p>
        </div>
        <div className="flex gap-3 flex-shrink-0">
          <button
            onClick={decline}
            className="px-4 py-2 text-sm text-gray-400 hover:text-white transition-colors"
          >
            Decline
          </button>
          <button
            onClick={accept}
            className="px-5 py-2 text-sm bg-primary text-white rounded-lg hover:bg-primary-600 transition-colors font-semibold"
          >
            Accept
          </button>
        </div>
      </div>
    </div>
  )
}