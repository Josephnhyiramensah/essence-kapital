import Spinner from './Spinner'

export default function Button({
  children,
  variant,
  size,
  loading,
  disabled,
  fullWidth,
  onClick,
  type,
  className,
}) {
  const v = variant || 'primary'
  const s = size || 'md'

  const base = 'inline-flex items-center justify-center gap-2 font-semibold rounded-lg transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed'

  const variants = {
    primary: 'bg-primary text-white hover:bg-primary-600',
    outline: 'border-2 border-primary text-primary hover:bg-primary hover:text-white',
    ghost: 'text-primary hover:bg-primary-50',
    danger: 'bg-red-500 text-white hover:bg-red-600',
    dark: 'bg-dark text-white hover:bg-dark-light',
    white: 'bg-white text-dark hover:bg-gray-50 border border-gray-200',
  }

  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-5 py-2.5 text-sm',
    lg: 'px-7 py-3.5 text-base',
  }

  return (
    <button
      type={type || 'button'}
      onClick={onClick}
      disabled={disabled || loading}
      className={
        base + ' ' +
        (variants[v] || variants.primary) + ' ' +
        (sizes[s] || sizes.md) + ' ' +
        (fullWidth ? 'w-full' : '') + ' ' +
        (className || '')
      }
    >
      {loading && (
        <Spinner size="sm" color={v === 'outline' ? 'primary' : 'white'} />
      )}
      {children}
    </button>
  )
}