import { Outlet, useLocation } from 'react-router-dom'
import { useEffect, useRef } from 'react'
import { trackPageView } from '../../utils/tracking'
import Navbar from './Navbar'
import Footer from './Footer'
import AnnouncementBar from '../ui/AnnouncementBar'
import CookieBanner from '../ui/CookieBanner'
import ChatWidget from '../ui/ChatWidget'
export default function PublicLayout() {
  const { pathname } = useLocation()

  const firstPage = useRef(true)

  // Scroll to top on every navigation, and count the page view for the pixels
  // (the first view is counted when they load)
  useEffect(function () {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    if (firstPage.current) { firstPage.current = false; return }
    trackPageView()
  }, [pathname])

  return (
    <div className="min-h-screen flex flex-col">
      <AnnouncementBar />
      <Navbar />
      <main className="flex-1 pt-16">
        <Outlet />
      </main>
      <Footer />
      <CookieBanner />
      <ChatWidget />
    </div>
  )
}