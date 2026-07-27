import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { ordersAPI, crmAPI, portfolioAPI, shopAPI } from '../../services/api'
import { useAuth } from '../../hooks/useAuth'
import { formatCurrency, formatDateTime, getStatusColor } from '../../utils/formatters'
import {
  MdShoppingBag, MdMessage, MdWork, MdInventory,
  MdTrendingUp, MdPeople, MdStar, MdLocalOffer,
} from 'react-icons/md'

export default function Dashboard() {
  const { user } = useAuth()

  const { data: ordersData } = useQuery({
    queryKey: ['orders', 'dashboard'],
    queryFn: async function () {
      const res = await ordersAPI.getAll({ limit: 5 })
      return res.data
    },
  })

  const { data: quotesData } = useQuery({
    queryKey: ['quotes', 'dashboard'],
    queryFn: async function () {
      const res = await crmAPI.getQuotes({ limit: 5 })
      return res.data
    },
  })

  const { data: analyticsData } = useQuery({
    queryKey: ['orders', 'analytics'],
    queryFn: async function () {
      const res = await ordersAPI.getAnalytics()
      return res.data.data
    },
  })

  const orders = ordersData?.data || []
  const quotes = quotesData?.data || []
  const stats = ordersData?.stats || []

  // Calculate totals from stats
  function getStatValue(statusName) {
    const found = stats.find(function (s) { return s._id === statusName })
    return found ? found.count : 0
  }

  function getTotalRevenue() {
    return stats.reduce(function (sum, s) {
      return s._id === 'Completed' ? sum + s.revenue : sum
    }, 0)
  }

  const summaryCards = [
    {
      label: 'New Orders',
      value: getStatValue('Pending'),
      icon: MdShoppingBag,
      color: 'bg-orange-50 text-primary',
      link: '/admin/orders',
    },
    {
      label: 'Pending Quotes',
      value: quotes.filter(function (q) { return q.status === 'New' }).length,
      icon: MdMessage,
      color: 'bg-blue-50 text-blue-600',
      link: '/admin/crm',
    },
    {
      label: 'Completed Orders',
      value: getStatValue('Completed'),
      icon: MdTrendingUp,
      color: 'bg-green-50 text-green-600',
      link: '/admin/orders',
    },
    {
      label: 'Total Revenue',
      value: formatCurrency(getTotalRevenue()),
      icon: MdTrendingUp,
      color: 'bg-purple-50 text-purple-600',
      link: '/admin/orders',
      isText: true,
    },
  ]

  const quickLinks = [
    { label: 'Add Product', to: '/admin/products', icon: MdInventory, color: 'bg-orange-50 text-primary' },
    { label: 'Add Project', to: '/admin/portfolio', icon: MdWork, color: 'bg-blue-50 text-blue-600' },
    { label: 'View Messages', to: '/admin/crm', icon: MdMessage, color: 'bg-green-50 text-green-600' },
    { label: 'Manage Promos', to: '/admin/promos', icon: MdLocalOffer, color: 'bg-purple-50 text-purple-600' },
    { label: 'Testimonials', to: '/admin/testimonials', icon: MdStar, color: 'bg-yellow-50 text-yellow-600' },
    { label: 'Team Members', to: '/admin/users', icon: MdPeople, color: 'bg-red-50 text-red-600' },
  ]

  return (
    <div className="space-y-6">

      {/* Welcome */}
      <div>
        <h2 className="text-2xl font-bold text-dark">
          Good {getGreeting()}, {user?.name?.split(' ')[0]} 👋
        </h2>
        <p className="text-gray-400 text-sm mt-1">
          Here is what is happening with Essence Kapital today.
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {summaryCards.map(function (card) {
          const Icon = card.icon
          return (
            <Link
              key={card.label}
              to={card.link}
              className="bg-white rounded-xl p-5 border border-gray-100 hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between mb-3">
                <div className={'w-10 h-10 rounded-lg flex items-center justify-center ' + card.color}>
                  <Icon size={20} />
                </div>
              </div>
              <p className={'font-bold mb-0.5 ' + (card.isText ? 'text-lg' : 'text-3xl')}>
                {card.value}
              </p>
              <p className="text-xs text-gray-400">{card.label}</p>
            </Link>
          )
        })}
      </div>

      {/* Main content grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Recent Orders */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 overflow-hidden">
          <div className="flex items-center justify-between p-5 border-b border-gray-100">
            <h3 className="font-bold text-dark">Recent Orders</h3>
            <Link to="/admin/orders" className="text-xs text-primary hover:underline">
              View all
            </Link>
          </div>
          <div className="overflow-x-auto">
            {orders.length === 0
              ? (
                <div className="p-8 text-center text-gray-400 text-sm">
                  No orders yet
                </div>
              )
              : (
                <table className="w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-left px-5 py-3 text-xs text-gray-500 font-medium">Order</th>
                      <th className="text-left px-5 py-3 text-xs text-gray-500 font-medium">Customer</th>
                      <th className="text-left px-5 py-3 text-xs text-gray-500 font-medium">Status</th>
                      <th className="text-right px-5 py-3 text-xs text-gray-500 font-medium">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {orders.map(function (order) {
                      return (
                        <tr key={order._id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-5 py-3.5">
                            <span className="font-medium text-dark">{order.order_number}</span>
                            <p className="text-xs text-gray-400">{formatDateTime(order.createdAt)}</p>
                          </td>
                          <td className="px-5 py-3.5">
                            <span className="text-dark">{order.customer_name}</span>
                            <p className="text-xs text-gray-400">{order.phone}</p>
                          </td>
                          <td className="px-5 py-3.5">
                            <span className={'badge ' + getStatusColor(order.status)}>
                              {order.status}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 text-right font-semibold text-dark">
                            {formatCurrency(order.total)}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              )
            }
          </div>
        </div>

        {/* Right column */}
        <div className="space-y-5">

          {/* Quick links */}
          <div className="bg-white rounded-xl border border-gray-100 p-5">
            <h3 className="font-bold text-dark mb-4">Quick Actions</h3>
            <div className="grid grid-cols-2 gap-3">
              {quickLinks.map(function (item) {
                const Icon = item.icon
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className="flex flex-col items-center gap-2 p-3 rounded-xl hover:bg-gray-50 transition-colors text-center"
                  >
                    <div className={'w-9 h-9 rounded-lg flex items-center justify-center ' + item.color}>
                      <Icon size={18} />
                    </div>
                    <span className="text-xs font-medium text-dark leading-tight">
                      {item.label}
                    </span>
                  </Link>
                )
              })}
            </div>
          </div>

          {/* Recent Quotes */}
          <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h3 className="font-bold text-dark">Recent Quotes</h3>
              <Link to="/admin/crm" className="text-xs text-primary hover:underline">
                View all
              </Link>
            </div>
            <div className="divide-y divide-gray-50">
              {quotes.length === 0
                ? (
                  <div className="p-6 text-center text-gray-400 text-sm">
                    No quote requests yet
                  </div>
                )
                : quotes.slice(0, 4).map(function (quote) {
                  return (
                    <div key={quote._id} className="px-5 py-3.5">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-dark">{quote.full_name}</p>
                        <span className={'badge ' + getStatusColor(quote.status)}>
                          {quote.status}
                        </span>
                      </div>
                      <p className="text-xs text-gray-400 mt-0.5">{quote.phone}</p>
                      {quote.service_type && (
                        <p className="text-xs text-primary mt-0.5">{quote.service_type}</p>
                      )}
                    </div>
                  )
                })
              }
            </div>
          </div>

        </div>
      </div>

      {/* Monthly revenue chart placeholder */}
      {analyticsData?.monthly && analyticsData.monthly.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <h3 className="font-bold text-dark mb-4">Monthly Revenue (GHS)</h3>
          <div className="flex items-end gap-2 h-32">
            {analyticsData.monthly.slice().reverse().map(function (month) {
              const maxRevenue = Math.max(...analyticsData.monthly.map(function (m) { return m.revenue }))
              const heightPercent = maxRevenue > 0 ? (month.revenue / maxRevenue) * 100 : 0
              return (
                <div key={month._id} className="flex-1 flex flex-col items-center gap-1">
                  <div
                    className="w-full bg-primary/20 rounded-t-sm relative group"
                    style={{ height: heightPercent + '%', minHeight: '4px' }}
                  >
                    <div
                      className="absolute inset-0 bg-primary rounded-t-sm opacity-70"
                      style={{ height: '100%' }}
                    />
                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-dark text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                      {formatCurrency(month.revenue)}
                    </div>
                  </div>
                  <span className="text-xs text-gray-400 truncate w-full text-center">
                    {month._id?.slice(5)}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      )}

    </div>
  )
}

function getGreeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'morning'
  if (hour < 17) return 'afternoon'
  return 'evening'
}