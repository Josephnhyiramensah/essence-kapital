export default function Spinner({ size, color }) {
  const s = size || 'md'
  const c = color || 'primary'

  const sizes = {
    sm: 'w-4 h-4 border-2',
    md: 'w-6 h-6 border-4',
    lg: 'w-10 h-10 border-4',
  }

  const colors = {
    primary: 'border-primary-100 border-t-primary',
    white: 'border-white/30 border-t-white',
    gray: 'border-gray-200 border-t-gray-500',
  }

  return (
    <div className={
      (sizes[s] || sizes.md) + ' ' +
      (colors[c] || colors.primary) + ' ' +
      'rounded-full animate-spin'
    } />
  )
}