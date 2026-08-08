import { useState, useEffect, useRef} from 'react'
import { Link, NavLink } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { HiMenu, HiX } from 'react-icons/hi'
import { MdShoppingCart, MdFavoriteBorder, MdPersonOutline } from 'react-icons/md'
import { useCart } from '../../hooks/useCart'
import { useSettings } from '../../hooks/useSettings'
import { useAuth } from '../../hooks/useAuth'
import Button from '../ui/Button'
import toast from 'react-hot-toast'

const LOGO = 'https://res.cloudinary.com/dgttawbta/image/upload/v1777311128/logo_t0wbno.jpg'

const navLinks = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Services', to: '/services' },
  { label: 'Projects', to: '/portfolio' },
  { label: 'Shop', to: '/shop' },
  { label: 'Contact', to: '/contact' },
]

function getNavClass(isActive) {
  return 'px-4 py-2 rounded-lg text-sm font-medium transition-colors ' +
    (isActive
      ? 'text-primary bg-primary-50'
      : 'text-gray-600 hover:text-primary hover:bg-gray-50')
}

function getMobileNavClass(isActive) {
  return 'px-4 py-3 rounded-lg text-sm font-medium transition-colors block ' +
    (isActive ? 'text-primary bg-primary-50' : 'text-gray-600 hover:text-primary')
}

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [showProfileMenu, setShowProfileMenu] = useState(false)
  const [showMobileProfileMenu, setShowMobileProfileMenu] = useState(false)
  const { itemCount } = useCart()
  const { settings } = useSettings()
  const { isAuthenticated, user, logout } = useAuth()

  useEffect(function () {
    function onScroll() { setScrolled(window.scrollY > 20) }
    window.addEventListener('scroll', onScroll)
    return function () { window.removeEventListener('scroll', onScroll) }
  }, [])

 const profileMenuRef = useRef(null)
 const mobileProfileMenuRef = useRef(null)

useEffect(function () {
  function handleClickOutside(e) {
    if (profileMenuRef.current && !profileMenuRef.current.contains(e.target)) {
      setShowProfileMenu(false)
    }
    if (mobileProfileMenuRef.current && !mobileProfileMenuRef.current.contains(e.target)) {
      setShowMobileProfileMenu(false)
    }
  }
  document.addEventListener('mousedown', handleClickOutside)
  return function () { document.removeEventListener('mousedown', handleClickOutside) }
}, [])
  const headerClass = scrolled
    ? 'fixed top-0 left-0 right-0 z-40 bg-white shadow-md py-3 transition-all duration-300'
    : 'fixed top-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-sm py-4 transition-all duration-300'

  return (
    <header className={headerClass}>
      <div className="container-main flex items-center justify-between">

        {/* ── Logo ── */}
        <Link to="/" className="flex items-center gap-2.5 flex-shrink-0">
          <img
            src={settings.logo_url || LOGO}
            alt="Essence Kapital"
            className="h-10 w-auto"
          />
        </Link>

        {/* ── Desktop nav links ── */}
        <nav className="hidden lg:flex items-center gap-1">
          {navLinks.map(function (link) {
            return (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                onClick={function () { setIsOpen(false) }}
                className={function (state) { return getNavClass(state.isActive) }}
              >
                {link.label}
              </NavLink>
            )
          })}
        </nav>

        {/* ── Desktop right actions ── */}
        <div className="hidden lg:flex items-center gap-2">

          {/* Wishlist */}
          <Link
            to="/shop"
            className="relative p-2.5 hover:bg-gray-100 rounded-xl transition-colors group"
            title="Wishlist"
          >
            <MdFavoriteBorder size={22} className="text-gray-500 group-hover:text-primary transition-colors" />
          </Link>

          {/* Cart */}
          <Link
            to="/cart"
            className="relative p-2.5 hover:bg-gray-100 rounded-xl transition-colors"
            title="Cart"
          >
            <MdShoppingCart size={22} className="text-gray-500 hover:text-primary transition-colors" />
            {itemCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-primary text-white text-xs rounded-full flex items-center justify-center font-bold">
                {itemCount}
              </span>
            )}
          </Link>

          {/* Login / Profile dropdown */}
          {isAuthenticated
            ? (
              <div className="relative" ref={profileMenuRef}>
  <button
    onClick={function () { setShowProfileMenu(function (p) { return !p }) }}
                  className="flex items-center gap-2 pl-3 pr-4 py-2 bg-primary-50 hover:bg-primary-100 rounded-xl transition-colors"
                >
                  <div className="w-7 h-7 bg-primary rounded-lg flex items-center justify-center text-white text-xs font-bold">
                    {user?.name?.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-sm font-semibold text-dark hidden xl:inline">
                    {user?.name?.split(' ')[0]}
                  </span>
                </button>

                <AnimatePresence>
                  {showProfileMenu && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.95 }}
                      transition={{ duration: 0.15 }}
                      
                      className="absolute right-0 top-full mt-2 w-52 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden z-50"
                    >
                      {/* User info */}
                      <div className="p-3 border-b border-gray-100">
                        <p className="font-bold text-dark text-sm">{user?.name}</p>
                        <p className="text-xs text-gray-400 truncate">{user?.email}</p>
                        <span className="text-xs bg-primary-50 text-primary px-2 py-0.5 rounded-full font-semibold capitalize mt-1 inline-block">
                          {user?.role}
                        </span>
                      </div>

                      <div className="p-2">
                        {/* Admin Dashboard — only for staff/admin/superadmin */}
                        {(user?.role === 'admin' || user?.role === 'superadmin' || user?.role === 'staff') && (
                          <Link
                            to="/admin"
                            onClick={function () { setShowProfileMenu(false) }}
                            className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-primary-50 hover:text-primary transition-colors text-sm font-medium text-gray-700"
                          >
                            <span>🛠️</span>
                            Admin Dashboard
                          </Link>
                        )}

                        <Link
                          to="/track-project"
                          onClick={function () { setShowProfileMenu(false) }}
                          className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-gray-50 transition-colors text-sm font-medium text-gray-700"
                        >
                          <span>📍</span>
                          Track My Project
                        </Link>

                        <Link
                          to="/shop"
                          onClick={function () { setShowProfileMenu(false) }}
                          className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-gray-50 transition-colors text-sm font-medium text-gray-700"
                        >
                          <span>🛒</span>
                          My Orders
                        </Link>

                        <div className="border-t border-gray-100 mt-1 pt-1">
                          <button
                            onClick={function () {
                              logout()
                              setShowProfileMenu(false)
                              toast.success('Signed out successfully')
                            }}
                            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-red-50 hover:text-red-500 transition-colors text-sm font-medium text-gray-600 text-left"
                          >
                            <span>🚪</span>
                            Sign Out
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
            : (
              <Link to="/login">
                <div className="flex items-center gap-2 pl-3 pr-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors cursor-pointer">
                  <MdPersonOutline size={20} className="text-gray-600" />
                  <span className="text-sm font-semibold text-gray-600 hidden xl:inline">Login</span>
                </div>
              </Link>
            )
          }

          {/* Get a Quote CTA */}
          <Link to="/contact" className="ml-1">
            <Button size="sm">Get a Quote</Button>
          </Link>

        </div>

        {/* ── Mobile right ── */}
        <div className="flex lg:hidden items-center gap-2">
          <Link to="/cart" className="relative p-2">
            <MdShoppingCart size={22} className="text-gray-600" />
            {itemCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-primary text-white text-xs rounded-full flex items-center justify-center font-bold">
                {itemCount}
              </span>
            )}
          </Link>

          {isAuthenticated
            ? (
              <div className="relative" ref={mobileProfileMenuRef}>
                <button
                  onClick={function () { setShowMobileProfileMenu(function (p) { return !p }) }}
                  className="p-2"
                >
                  <div className="w-7 h-7 bg-primary rounded-lg flex items-center justify-center text-white text-xs font-bold">
                    {user?.name?.charAt(0).toUpperCase()}
                  </div>
                </button>

                <AnimatePresence>
                  {showMobileProfileMenu && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.95 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 top-full mt-2 w-64 max-w-[calc(100vw-2rem)] bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden z-50"
                    >
                      <div className="p-3 border-b border-gray-100">
                        <p className="font-bold text-dark text-sm">{user?.name}</p>
                        <p className="text-xs text-gray-400 truncate">{user?.email}</p>
                        <span className="text-xs bg-primary-50 text-primary px-2 py-0.5 rounded-full font-semibold capitalize mt-1 inline-block">
                          {user?.role}
                        </span>
                      </div>

                      <div className="p-2">
                        {(user?.role === 'admin' || user?.role === 'superadmin' || user?.role === 'staff') && (
                          <Link
                            to="/admin"
                            onClick={function () { setShowMobileProfileMenu(false) }}
                            className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-primary-50 hover:text-primary transition-colors text-sm font-medium text-gray-700"
                          >
                            <span>🛠️</span>
                            Admin Dashboard
                          </Link>
                        )}

                        <Link
                          to="/track-project"
                          onClick={function () { setShowMobileProfileMenu(false) }}
                          className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-gray-50 transition-colors text-sm font-medium text-gray-700"
                        >
                          <span>📍</span>
                          Track My Project
                        </Link>

                        <Link
                          to="/shop"
                          onClick={function () { setShowMobileProfileMenu(false) }}
                          className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-gray-50 transition-colors text-sm font-medium text-gray-700"
                        >
                          <span>🛒</span>
                          My Orders
                        </Link>

                        <div className="border-t border-gray-100 mt-1 pt-1">
                          <button
                            onClick={function () {
                              logout()
                              setShowMobileProfileMenu(false)
                              toast.success('Signed out successfully')
                            }}
                            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-red-50 hover:text-red-500 transition-colors text-sm font-medium text-gray-600 text-left"
                          >
                            <span>🚪</span>
                            Sign Out
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
            : (
              <Link to="/login" className="p-2">
                <MdPersonOutline size={22} className="text-gray-600" />
              </Link>
            )
          }

          <button
            onClick={function () { setIsOpen(function (p) { return !p }) }}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            {isOpen ? <HiX size={24} /> : <HiMenu size={24} />}
          </button>
        </div>

      </div>

      {/* ── Mobile menu ── */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="lg:hidden bg-white border-t border-gray-100 overflow-hidden"
          >
            <div className="container-main py-4 flex flex-col gap-1">
              {navLinks.map(function (link) {
                return (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    end={link.to === '/'}
                    onClick={function () { setIsOpen(false) }}
                    className={function (state) { return getMobileNavClass(state.isActive) }}
                  >
                    {link.label}
                  </NavLink>
                )
              })}

              <div className="pt-3 mt-1 border-t border-gray-100 flex gap-3">
                {isAuthenticated
                  ? (
                    <button
                      onClick={function () { logout(); setIsOpen(false); toast.success('Signed out') }}
                      className="flex-1 btn-outline text-sm py-2.5"
                    >
                      Sign Out
                    </button>
                  )
                  : (
                    <Link to="/login" className="flex-1" onClick={function () { setIsOpen(false) }}>
                      <Button variant="outline" fullWidth size="sm">
                        <MdPersonOutline size={16} />
                        Login
                      </Button>
                    </Link>
                  )
                }
                <Link to="/contact" className="flex-1" onClick={function () { setIsOpen(false) }}>
                  <Button fullWidth size="sm">Get a Quote</Button>
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}