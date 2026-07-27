import { useEffect, useState, useRef } from 'react'

/**
 * PageLoader — Modern Agency style
 * Clean cream background, big black wordmark, subtle progress counter
 */
export default function PageLoader({ duration = 3500, onComplete }) {
  const [progress, setProgress] = useState(0)
  const [leaving, setLeaving] = useState(false)
  const [hidden, setHidden] = useState(false)
  const startRef = useRef(Date.now())

  // Smooth progress counter
  useEffect(function () {
    const interval = setInterval(function () {
      const elapsed = Date.now() - startRef.current
      const pct = Math.min(100, Math.round((elapsed / duration) * 100))
      setProgress(pct)
      if (pct >= 100) clearInterval(interval)
    }, 30)
    return function () { clearInterval(interval) }
  }, [duration])

  // Trigger leave animation
  useEffect(function () {
    const timer = setTimeout(function () { setLeaving(true) }, duration)
    return function () { clearTimeout(timer) }
  }, [duration])

  // Unmount after exit animation
  useEffect(function () {
    if (!leaving) return
    const t = setTimeout(function () {
      setHidden(true)
      if (onComplete) onComplete()
    }, 900)
    return function () { clearTimeout(t) }
  }, [leaving, onComplete])

  if (hidden) return null

  const brandLetters = 'ESSENCE KAPITAL'.split('')

  return (
    <div
      className={'fixed inset-0 z-[9999] overflow-hidden transition-transform duration-[900ms] ease-[cubic-bezier(0.76,0,0.24,1)] ' +
        (leaving ? '-translate-y-full' : 'translate-y-0')}
      style={{ backgroundColor: '#F5F3EE' }}
    >
      <style>{`
        @keyframes letterReveal {
          0% { transform: translateY(110%); opacity: 0; }
          100% { transform: translateY(0); opacity: 1; }
        }
        @keyframes subtleFloat {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-3px); }
        }
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
        .letter-reveal {
          display: inline-block;
          animation: letterReveal 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94) both;
        }
        .tagline-fade {
          animation: subtleFloat 3s ease-in-out infinite;
        }
        .blink-dot {
          animation: blink 1.4s ease-in-out infinite;
        }
      `}</style>

      {/* Top-left brand corner */}
      <div className="absolute top-8 left-8 flex items-center gap-2.5">
        <div className="w-2 h-2 rounded-full bg-[#FF5500] blink-dot" />
        <span className="text-xs uppercase tracking-[0.25em] font-medium text-gray-500">
          Loading
        </span>
      </div>

      {/* Top-right progress counter */}
      <div className="absolute top-8 right-8 text-right">
        <div className="font-mono text-xs uppercase tracking-[0.2em] text-gray-400 mb-1">
          {String(progress).padStart(2, '0')} <span className="text-gray-300">/</span> 100
        </div>
      </div>

      {/* CENTER — Big wordmark */}
      <div className="absolute inset-0 flex flex-col items-center justify-center px-6">

        {/* Small label above */}
        <p
          className="text-xs uppercase tracking-[0.4em] text-gray-500 mb-6 letter-reveal"
          style={{ animationDelay: '0s' }}
        >
          Welcome to
        </p>

        {/* The big wordmark — each letter animated */}
        <div className="overflow-hidden">
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-black text-[#0a0a0a] tracking-tight leading-none">
            {brandLetters.map(function (letter, i) {
              return (
                <span
                  key={i}
                  className="letter-reveal"
                  style={{
                    animationDelay: 0.05 * i + 0.2 + 's',
                    display: letter === ' ' ? 'inline' : 'inline-block',
                    width: letter === ' ' ? '0.3em' : 'auto',
                  }}
                >
                  {letter === ' ' ? '\u00A0' : letter}
                </span>
              )
            })}
          </h1>
        </div>

        {/* Underline accent */}
        <div
          className="h-[2px] bg-[#FF5500] mt-8 origin-left"
          style={{
            width: progress + '%',
            maxWidth: '300px',
            transition: 'width 0.3s ease-out',
          }}
        />

        {/* Tagline below */}
        <p
          className="text-xs md:text-sm uppercase tracking-[0.5em] text-gray-600 mt-8 letter-reveal"
          style={{ animationDelay: '1.2s' }}
        >
          Engineering &nbsp;·&nbsp; Aluminum Works
        </p>
      </div>

      {/* Bottom-left footer */}
      <div
        className="absolute bottom-8 left-8 letter-reveal"
        style={{ animationDelay: '1.4s' }}
      >
        <p className="text-xs uppercase tracking-[0.2em] text-gray-500">
          Est. <span className="text-[#0a0a0a] font-semibold">2024</span>
        </p>
      </div>

      {/* Bottom-right footer */}
      <div
        className="absolute bottom-8 right-8 text-right letter-reveal"
        style={{ animationDelay: '1.4s' }}
      >
        <p className="text-xs uppercase tracking-[0.2em] text-gray-500">
          Accra <span className="text-gray-300">·</span> Ghana
        </p>
      </div>

      {/* Full-width thin progress line at bottom */}
      <div className="absolute bottom-0 left-0 w-full h-[1px] bg-gray-200">
        <div
          className="h-full bg-[#0a0a0a] transition-all duration-300 ease-out"
          style={{ width: progress + '%' }}
        />
      </div>
    </div>
  )
}