import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { MdDownload, MdAssessment, MdShoppingBag, MdPeople, MdInventory } from 'react-icons/md'
import { ordersAPI, shopAPI, authAPI, portfolioAPI } from '../../services/api'
import { formatCurrency, formatDate } from '../../utils/formatters'
import toast from 'react-hot-toast'

function downloadCSV(filename, headers, rows) {
  const csvHeaders = headers.join(',')
  const csvRows = rows.map(function (row) {
    return row.map(function (cell) {
      const str = String(cell || '').replace(/"/g, '""')
      return str.includes(',') || str.includes('"') ? '"' + str + '"' : str
    }).join(',')
  })
  const csvContent = [csvHeaders, ...csvRows].join('\n')
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename + '_' + new Date().toISOString().slice(0, 10) + '.csv'
  link.click()
  URL.revokeObjectURL(url)
  toast.success(filename + ' downloaded')
}

export default function Reports() {
  const [downloading, setDownloading] = useState('')

  const { data: ordersData } = useQuery({
    queryKey: ['orders-report'],
    queryFn: async function () {
      const res = await ordersAPI.getAll({ limit: 1000 })
      return res.data.data
    },
  })

  const { data: productsData } = useQuery({
    queryKey: ['products-report'],
    queryFn: async function () {
      const res = await shopAPI.getProducts({ limit: 1000 })
      return res.data.data
    },
  })

  const { data: usersData } = useQuery({
    queryKey: ['users-report'],
    queryFn: async function () {
      const res = await authAPI.getUsers()
      return res.data.data
    },
  })

  const { data: portfolioData } = useQuery({
    queryKey: ['portfolio-report'],
    queryFn: async function () {
      const res = await portfolioAPI.getAdminAll()
      return res.data.data
    },
  })

  function downloadOrders() {
    setDownloading('orders')
    const orders = ordersData || []
    const headers = ['Order Number', 'Customer', 'Phone', 'Email', 'Location', 'Payment Method', 'Status', 'Subtotal', 'Delivery', 'Discount', 'Total', 'Date']
    const rows = orders.map(function (o) {
      return [
        o.order_number,
        o.customer_name,
        o.phone,
        o.email || '',
        o.location || '',
        o.payment_method,
        o.status,
        o.subtotal,
        o.delivery_fee,
        o.discount || 0,
        o.total,
        formatDate(o.createdAt),
      ]
    })
    downloadCSV('Essence_Kapital_Orders', headers, rows)
    setDownloading('')
  }

  function downloadProducts() {
    setDownloading('products')
    const products = productsData || []
    const headers = ['Name', 'Category', 'SKU', 'Pricing Type', 'Base Price', 'Status', 'Featured', 'Date Added']
    const rows = products.map(function (p) {
      return [
        p.name,
        p.category?.name || '',
        p.sku || '',
        p.pricing?.pricing_type || '',
        p.pricing?.base_price || '',
        p.is_active ? 'Active' : 'Inactive',
        p.is_featured ? 'Yes' : 'No',
        formatDate(p.createdAt),
      ]
    })
    downloadCSV('Essence_Kapital_Products', headers, rows)
    setDownloading('')
  }

  function downloadUsers() {
    setDownloading('users')
    const users = usersData || []
    const headers = ['Name', 'Email', 'Role', 'Staff ID', 'Status', 'Last Login', 'Date Joined']
    const rows = users.map(function (u) {
      return [
        u.name,
        u.email,
        u.role,
        u.staff_id || '',
        u.is_active ? 'Active' : 'Inactive',
        u.last_login ? formatDate(u.last_login) : 'Never',
        formatDate(u.createdAt),
      ]
    })
    downloadCSV('Essence_Kapital_Users', headers, rows)
    setDownloading('')
  }

  function downloadPortfolio() {
    setDownloading('portfolio')
    const projects = portfolioData || []
    const headers = ['Title', 'Category', 'Location', 'Client', 'Duration', 'Status', 'Featured', 'Completion Date']
    const rows = projects.map(function (p) {
      return [
        p.title,
        p.category?.name || '',
        p.location || '',
        p.client || '',
        p.duration || '',
        p.is_published ? 'Published' : 'Draft',
        p.is_featured ? 'Yes' : 'No',
        p.completion_date ? formatDate(p.completion_date) : '',
      ]
    })
    downloadCSV('Essence_Kapital_Projects', headers, rows)
    setDownloading('')
  }

  function downloadFinancialSummary() {
    setDownloading('financial')
    const orders = ordersData || []

    // Monthly summary
    const monthly = {}
    orders.forEach(function (order) {
      const month = order.createdAt?.slice(0, 7) || 'Unknown'
      if (!monthly[month]) {
        monthly[month] = { orders: 0, revenue: 0, completed: 0, pending: 0, cancelled: 0 }
      }
      monthly[month].orders++
      if (order.status === 'Completed') {
        monthly[month].revenue += order.total || 0
        monthly[month].completed++
      }
      if (order.status === 'Pending') monthly[month].pending++
      if (order.status === 'Cancelled') monthly[month].cancelled++
    })

    const headers = ['Month', 'Total Orders', 'Completed', 'Pending', 'Cancelled', 'Revenue (GHS)']
    const rows = Object.keys(monthly).sort().map(function (month) {
      const m = monthly[month]
      return [month, m.orders, m.completed, m.pending, m.cancelled, m.revenue.toFixed(2)]
    })

    // Add totals row
    const totalRevenue = orders
      .filter(function (o) { return o.status === 'Completed' })
      .reduce(function (sum, o) { return sum + (o.total || 0) }, 0)
    rows.push(['TOTAL', orders.length, '', '', '', totalRevenue.toFixed(2)])

    downloadCSV('Essence_Kapital_Financial_Report', headers, rows)
    setDownloading('')
  }

  const reportCards = [
    {
      id: 'financial',
      title: 'Financial Report',
      description: 'Monthly revenue summary, order counts, completed vs pending vs cancelled breakdown.',
      icon: MdAssessment,
      color: 'bg-green-50 text-green-600',
      action: downloadFinancialSummary,
      count: (ordersData || []).filter(function(o){return o.status === 'Completed'}).length + ' completed orders',
    },
    {
      id: 'orders',
      title: 'All Orders',
      description: 'Full order list with customer details, payment method, status and totals.',
      icon: MdShoppingBag,
      color: 'bg-primary-50 text-primary',
      action: downloadOrders,
      count: (ordersData || []).length + ' orders',
    },
    {
      id: 'products',
      title: 'Products Report',
      description: 'All products with category, pricing type, SKU and active status.',
      icon: MdInventory,
      color: 'bg-blue-50 text-blue-600',
      action: downloadProducts,
      count: (productsData || []).length + ' products',
    },
    {
      id: 'users',
      title: 'Team & Users',
      description: 'All staff and admin accounts with roles, staff IDs and login history.',
      icon: MdPeople,
      color: 'bg-purple-50 text-purple-600',
      action: downloadUsers,
      count: (usersData || []).length + ' users',
    },
    {
      id: 'portfolio',
      title: 'Projects Report',
      description: 'All portfolio projects with location, client, category and completion dates.',
      icon: MdAssessment,
      color: 'bg-orange-50 text-orange-600',
      action: downloadPortfolio,
      count: (portfolioData || []).length + ' projects',
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-black text-dark">Reports & Export</h2>
        <p className="text-gray-400 text-sm">Download data as CSV — opens in Excel, Google Sheets or any spreadsheet app</p>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          {
            label: 'Total Orders',
            value: (ordersData || []).length,
            color: 'text-primary',
          },
          {
            label: 'Total Revenue',
            value: formatCurrency((ordersData || [])
              .filter(function(o){return o.status==='Completed'})
              .reduce(function(s,o){return s+(o.total||0)},0)),
            color: 'text-green-600',
          },
          {
            label: 'Products',
            value: (productsData || []).length,
            color: 'text-blue-600',
          },
          {
            label: 'Team Members',
            value: (usersData || []).length,
            color: 'text-purple-600',
          },
        ].map(function (stat) {
          return (
            <div key={stat.label} className="bg-white rounded-xl p-5 border border-gray-100">
              <p className={'text-2xl font-black ' + stat.color}>{stat.value}</p>
              <p className="text-xs text-gray-400 mt-1">{stat.label}</p>
            </div>
          )
        })}
      </div>

      {/* Report cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {reportCards.map(function (report) {
          const Icon = report.icon
          const isLoading = downloading === report.id
          return (
            <motion.div
              key={report.id}
              whileHover={{ y: -2 }}
              className="bg-white rounded-2xl border border-gray-100 p-6 hover:shadow-md transition-all"
            >
              <div className={'w-12 h-12 rounded-xl flex items-center justify-center mb-4 ' + report.color}>
                <Icon size={24} />
              </div>
              <h3 className="font-black text-dark text-lg mb-2">{report.title}</h3>
              <p className="text-gray-400 text-sm leading-relaxed mb-4">{report.description}</p>
              <p className="text-xs text-gray-400 mb-5 font-medium">{report.count}</p>
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={report.action}
                disabled={isLoading}
                className="w-full btn-primary flex items-center justify-center gap-2 py-3"
              >
                {isLoading
                  ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Preparing...</>
                  : <><MdDownload size={18} />Download CSV</>
                }
              </motion.button>
            </motion.div>
          )
        })}
      </div>

      <div className="bg-primary-50 border border-primary/20 rounded-2xl p-5">
        <p className="text-sm text-gray-600 leading-relaxed">
          <strong className="text-dark">How to open in Excel:</strong> Download the CSV file →
          Open Excel → File → Import → Select the CSV file → Follow the import wizard.
          All data is formatted for easy sorting and filtering.
        </p>
      </div>
    </div>
  )
}