import { Outlet, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import Navbar from './Navbar'
import Footer from './Footer'
import AnnouncementBar from '../ui/AnnouncementBar'
import CookieBanner from '../ui/CookieBanner'
import ChatWidget from '../ui/ChatWidget'
export default function PublicLayout() {
  const { pathname } = useLocation()

  // Scroll to top on every navigation
  useEffect(function () {
    window.scrollTo({ top: 0, behavior: 'smooth' })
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