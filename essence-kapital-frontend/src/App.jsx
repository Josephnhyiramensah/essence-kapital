import { lazy, Suspense, useState, useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './hooks/useAuth'
import { useSettings } from './hooks/useSettings'

// Layout
import PublicLayout from './components/layout/PublicLayout'
import AdminLayout from './components/layout/AdminLayout'
import PageLoader from './components/ui/PageLoader'

// ── Lazy load all pages ───────────────────────────────────────────────────────
// Public pages
const Home             = lazy(function () { return import('./pages/Home') })
const About            = lazy(function () { return import('./pages/About') })
const Services         = lazy(function () { return import('./pages/Services') })
const Director         = lazy(function () { return import('./pages/Director') })
const Contact          = lazy(function () { return import('./pages/Contact') })
const Portfolio        = lazy(function () { return import('./pages/Portfolio') })
const ProjectDetail    = lazy(function () { return import('./pages/ProjectDetail') })
const Shop             = lazy(function () { return import('./pages/Shop') })
const ProductDetail    = lazy(function () { return import('./pages/ProductDetail') })
const Cart             = lazy(function () { return import('./pages/Cart') })
const Checkout         = lazy(function () { return import('./pages/Checkout') })
const OrderConfirmation = lazy(function () { return import('./pages/OrderConfirmation') })
const TrackProject     = lazy(function () { return import('./pages/TrackProject') })
const Estimator        = lazy(function () { return import('./pages/Estimator') })
const PrivacyPolicy    = lazy(function () { return import('./pages/PrivacyPolicy') })
const TermsConditions  = lazy(function () { return import('./pages/TermsConditions') })
const RefundPolicy     = lazy(function () { return import('./pages/RefundPolicy') })
const CookiePolicy     = lazy(function () { return import('./pages/CookiePolicy') })
const NotFound         = lazy(function () { return import('./pages/NotFound') })
const Register         = lazy(function () { return import('./pages/Register') })
const ForgotPassword   = lazy(function () { return import('./pages/ForgotPassword') })
const ResetPassword    = lazy(function () { return import('./pages/ResetPassword') })

// Auth
const Login            = lazy(function () { return import('./pages/Login') })

// Admin pages
const Dashboard           = lazy(function () { return import('./pages/admin/Dashboard') })
const OrderManager        = lazy(function () { return import('./pages/admin/OrderManager') })
const ProductManager      = lazy(function () { return import('./pages/admin/ProductManager') })
const PortfolioManager    = lazy(function () { return import('./pages/admin/PortfolioManager') })
const CRMManager          = lazy(function () { return import('./pages/admin/CRMManager') })
const TrackerManager      = lazy(function () { return import('./pages/admin/TrackerManager') })
const EstimatorManager    = lazy(function () { return import('./pages/admin/EstimatorManager') })
const PromoManager        = lazy(function () { return import('./pages/admin/PromoManager') })
const SubscriptionManager = lazy(function () { return import('./pages/admin/SubscriptionManager') })
const TestimonialManager  = lazy(function () { return import('./pages/admin/TestimonialManager') })
const InvoiceManager      = lazy(function () { return import('./pages/admin/InvoiceManager') })
const MediaManager        = lazy(function () { return import('./pages/admin/MediaManager') })
const AuditLog            = lazy(function () { return import('./pages/admin/AuditLog') })
const UserManager         = lazy(function () { return import('./pages/admin/UserManager') })
const ContentManager      = lazy(function () { return import('./pages/admin/ContentManager') })
const AdminSettings       = lazy(function () { return import('./pages/admin/Settings') })
const Reports             = lazy(function () { return import('./pages/admin/Reports') })

// ── Route Guards ──────────────────────────────────────────────────────────────
function ProtectedRoute({ children }) {
  const { isAuthenticated, user, isLoading } = useAuth()
  if (isLoading) return <PageLoader />
  if (!isAuthenticated) return <Navigate to="/login" replace />
  if (user?.role === 'customer') return <Navigate to="/" replace />
  return children
}

function GuestRoute({ children }) {
  const { isAuthenticated, user, isLoading } = useAuth()
  if (isLoading) return <PageLoader />
  if (isAuthenticated) {
    if (user?.role === 'customer') return <Navigate to="/" replace />
    return <Navigate to="/admin" replace />
  }
  return children
}

function MaintenanceGuard({ children }) {
  const { maintenanceMode } = useSettings()
  const { isSuperAdmin } = useAuth()

  if (maintenanceMode && !isSuperAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center max-w-md mx-auto px-6">
          <div className="text-6xl mb-6">🔧</div>
          <h1 className="text-3xl font-bold text-gray-800 mb-3">
            Under Maintenance
          </h1>
          <p className="text-gray-500 mb-6">
            We are currently performing scheduled maintenance.
            We will be back shortly.
          </p>
          <p className="text-sm text-gray-400">— Essence Kapital Team</p>
        </div>
      </div>
    )
  }

  return children
}

// ── App ───────────────────────────────────────────────────────────────────────
export default function App() {
  // ═══ INTRO LOADER STATE ═══
  // Shows the branded loader on FIRST visit per browser session
  const [showIntroLoader, setShowIntroLoader] = useState(function () {
    return !sessionStorage.getItem('ek_seen_loader')
  })

  useEffect(function () {
    if (showIntroLoader) {
      sessionStorage.setItem('ek_seen_loader', '1')
    }
  }, [showIntroLoader])

  return (
    <>
      {/* ═══ BRANDED INTRO LOADER (first visit only) ═══ */}
      {showIntroLoader && (
        <PageLoader
          duration={4500}
          onComplete={function () { setShowIntroLoader(false) }}
        />
      )}

      {/* ═══ MAIN APP ROUTES ═══ */}
      <Suspense fallback={<PageLoader />}>
        <Routes>

          <Route path="/admin/login" element={<GuestRoute><Login /></GuestRoute>} />
          <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
          <Route path="/register" element={<GuestRoute><Register /></GuestRoute>} />
          <Route path="/forgot-password" element={<GuestRoute><ForgotPassword /></GuestRoute>} />
          <Route path="/reset-password/:token" element={<GuestRoute><ResetPassword /></GuestRoute>} />

          {/* ── Public Routes ── */}
          <Route element={
            <MaintenanceGuard>
              <PublicLayout />
            </MaintenanceGuard>
          }>
            <Route path="/"                    element={<Home />} />
            <Route path="/about"               element={<About />} />
            <Route path="/services"            element={<Services />} />
            <Route path="/director"            element={<Director />} />
            <Route path="/contact"             element={<Contact />} />
            <Route path="/portfolio"           element={<Portfolio />} />
            <Route path="/portfolio/:slug"     element={<ProjectDetail />} />
            <Route path="/shop"                element={<Shop />} />
            <Route path="/shop/:slug"          element={<ProductDetail />} />
            <Route path="/cart"                element={<Cart />} />
            <Route path="/checkout"            element={<Checkout />} />
            <Route path="/order-confirmation"  element={<OrderConfirmation />} />
            <Route path="/track-project"       element={<TrackProject />} />
            <Route path="/estimator"           element={<Estimator />} />
            <Route path="/privacy-policy"      element={<PrivacyPolicy />} />
            <Route path="/terms-conditions"    element={<TermsConditions />} />
            <Route path="/refund-policy"       element={<RefundPolicy />} />
            <Route path="/cookie-policy"       element={<CookiePolicy />} />
          </Route>

          {/* ── Admin Routes ── */}
          <Route path="/admin" element={
            <ProtectedRoute><AdminLayout /></ProtectedRoute>
          }>
            <Route index                    element={<Dashboard />} />
            <Route path="orders"            element={<OrderManager />} />
            <Route path="products"          element={<ProductManager />} />
            <Route path="portfolio"         element={<PortfolioManager />} />
            <Route path="crm"               element={<CRMManager />} />
            <Route path="tracker"           element={<TrackerManager />} />
            <Route path="estimator"         element={<EstimatorManager />} />
            <Route path="promos"            element={<PromoManager />} />
            <Route path="subscriptions"     element={<SubscriptionManager />} />
            <Route path="testimonials"      element={<TestimonialManager />} />
            <Route path="invoices"          element={<InvoiceManager />} />
            <Route path="media"             element={<MediaManager />} />
            <Route path="audit-log"         element={<AuditLog />} />
            <Route path="users"             element={<UserManager />} />
            <Route path="content"           element={<ContentManager />} />
            <Route path="settings"          element={<AdminSettings />} />
            <Route path="reports"           element={<Reports />} />
          </Route>

          {/* ── 404 ── */}
          <Route path="*" element={<NotFound />} />

        </Routes>
      </Suspense>
    </>
  )
}