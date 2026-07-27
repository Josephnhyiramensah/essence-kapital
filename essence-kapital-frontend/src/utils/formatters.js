export function formatCurrency(amount, currency) {
  const cur = currency || 'GHS'
  return cur + ' ' + Number(amount || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}

export function formatDate(date) {
  if (!date) return '—'
  return new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function formatDateTime(date) {
  if (!date) return '—'
  return new Date(date).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

export function timeAgo(date) {
  if (!date) return '—'
  const seconds = Math.floor((new Date() - new Date(date)) / 1000)
  if (seconds < 60) return 'just now'
  if (seconds < 3600) return Math.floor(seconds / 60) + 'm ago'
  if (seconds < 86400) return Math.floor(seconds / 3600) + 'h ago'
  return Math.floor(seconds / 86400) + 'd ago'
}

export function truncate(text, length) {
  const max = length || 100
  if (!text) return ''
  return text.length > max ? text.substring(0, max) + '...' : text
}

export function getStatusColor(status) {
  const map = {
    Pending: 'bg-yellow-100 text-yellow-800',
    Confirmed: 'bg-blue-100 text-blue-800',
    Processing: 'bg-purple-100 text-purple-800',
    Completed: 'bg-green-100 text-green-800',
    Cancelled: 'bg-red-100 text-red-800',
    Active: 'bg-green-100 text-green-800',
    Expired: 'bg-red-100 text-red-800',
    New: 'bg-orange-100 text-orange-800',
    Contacted: 'bg-blue-100 text-blue-800',
    Won: 'bg-green-100 text-green-800',
    Lost: 'bg-red-100 text-red-800',
  }
  return map[status] || 'bg-gray-100 text-gray-800'
}

export function whatsappLink(phone, message) {
  const cleaned = phone ? phone.replace(/\D/g, '') : ''
  const encoded = encodeURIComponent(message || '')
  return 'https://wa.me/' + cleaned + '?text=' + encoded
}