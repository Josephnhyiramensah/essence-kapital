import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  MdDashboard, MdShoppingBag, MdInventory, MdWork,
  MdPeople, MdMessage, MdTrackChanges, MdCalculate,
  MdLocalOffer, MdCardMembership, MdStar, MdReceipt,
  MdPermMedia, MdHistory, MdManageAccounts, MdCampaign,
  MdSettings, MdMenu, MdClose, MdAssessment, MdLogout,
} from 'react-icons/md'
import { useAuth } from '../../hooks/useAuth'
import toast from 'react-hot-toast'

const LOGO = 'https://res.cloudinary.com/dgttawbta/image/upload/v1777311128/logo_t0wbno.jpg'

const navItems = [
  { label: 'Dashboard',     to: '/admin',              icon: MdDashboard,      end: true },
  { label: 'Orders',        to: '/admin/orders',       icon: MdShoppingBag },
  { label: 'Products',      to: '/admin/products',     icon: MdInventory },
  { label: 'Portfolio',     to: '/admin/portfolio',    icon: MdWork },
  { label: 'CRM',           to: '/admin/crm',          icon: MdMessage },
  { label: 'Tracker',       to: '/admin/tracker',      icon: MdTrackChanges },
  { label: 'Estimator',     to: '/admin/estimator',    icon: MdCalculate },
  { label: 'Promos',        to: '/admin/promos',       icon: MdLocalOffer },
  { label: 'Subscriptions', to: '/admin/subscriptions',icon: MdCardMembership },
  { label: 'Testimonials',  to: '/admin/testimonials', icon: MdStar },
  { label: 'Invoices',      to: '/admin/invoices',     icon: MdReceipt },
  { label: 'Media',         to: '/admin/media',        icon: MdPermMedia },
  { label: 'Content',       to: '/admin/content',      icon: MdCampaign },
  { label: 'Reports',       to: '/admin/reports',      icon: MdAssessment },
  { label: 'Users',         to: '/admin/users',        icon: MdManageAccounts },
  { label: 'Audit Log',     to: '/admin/audit-log',    icon: MdHistory },
  { label: 'Settings',      to: '/admin/settings',     icon: MdSettings },
]

function NavItem({ item }) {
  return (
    <NavLink
      to={item.to}
      end={item.end}
      className={function (state) {
        return 'flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-sm font-medium ' +
          (state.isActive
            ? 'bg-primary text-white shadow-md shadow-primary/30'
            : 'text-gray-400 hover:bg-white/5 hover:text-white')
      }}
    >
      <item.icon size={20} className="flex-shrink-0" />
      <span>{item.label}</span>
    </NavLink>
  )
}

export default function AdminLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)

  function handleLogout() {
    logout()
    toast.success('Signed out')
    navigate('/login')
  }

  const Sidebar = (
    <div className="h-full flex flex-col bg-dark">

      {/* Logo */}
      <div className="p-5 border-b border-white/10 flex-shrink-0">
        <Link to="/" className="flex items-center gap-3">
          <img src={LOGO} alt="Essence Kapital" className="h-9 w-auto" />
          <div className="hidden xl:block">
            <p className="text-white font-black text-xs leading-tight">ESSENCE KAPITAL</p>
            <p className="text-gray-500 text-xs leading-tight">Admin Panel</p>
          </div>
        </Link>
      </div>

      {/* User info */}
      <div className="px-4 py-3 border-b border-white/10 flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-primary rounded-xl flex items-center justify-center text-white font-black text-sm flex-shrink-0">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-white text-sm font-bold truncate">{user?.name}</p>
            <p className="text-gray-500 text-xs capitalize">{user?.role}</p>
          </div>
        </div>
      </div>

      {/* Nav links */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        {navItems.map(function (item) {
          return <NavItem key={item.to} item={item} />
        })}
      </nav>

      {/* Bottom actions */}
      <div className="p-3 border-t border-white/10 flex-shrink-0 space-y-1">
        <Link
          to="/"
          className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-gray-400 hover:bg-white/5 hover:text-white transition-all"
        >
          <MdWork size={20} />
          <span>View Website</span>
        </Link>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-gray-400 hover:bg-red-500/10 hover:text-red-400 transition-all"
        >
          <MdLogout size={20} />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  )

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">

      {/* Desktop sidebar */}
      <aside className="hidden lg:flex w-60 xl:w-64 flex-shrink-0 flex-col">
        {Sidebar}
      </aside>

      {/* Mobile sidebar overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={function () { setMobileOpen(false) }}
              className="fixed inset-0 bg-black/60 z-40 lg:hidden"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 30 }}
              className="fixed left-0 top-0 bottom-0 w-64 z-50 lg:hidden"
            >
              {Sidebar}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

        {/* Top bar */}
        <header className="bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between flex-shrink-0">
          <button
            onClick={function () { setMobileOpen(true) }}
            className="lg:hidden p-2 hover:bg-gray-100 rounded-xl"
          >
            <MdMenu size={22} />
          </button>

          <div className="hidden lg:block">
            <h1 className="text-lg font-black text-dark">Admin Dashboard</h1>
          </div>

          <div className="flex items-center gap-3 ml-auto">
            <Link
              to="/"
              className="text-xs text-gray-400 hover:text-primary transition-colors font-medium"
            >
              ← View Website
            </Link>
            <div className="w-9 h-9 bg-primary-50 rounded-xl flex items-center justify-center">
              <span className="text-primary font-black text-sm">
                {user?.name?.charAt(0).toUpperCase()}
              </span>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}