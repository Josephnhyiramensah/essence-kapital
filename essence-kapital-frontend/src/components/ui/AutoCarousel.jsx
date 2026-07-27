import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MdPlayCircle, MdPause, MdImage } from 'react-icons/md'

/**
 * AutoCarousel — auto-rotating media carousel for card thumbnails
 *
 * Props:
 *   images          (array of URLs)
 *   videos          (array of URLs, optional)
 *   interval        (ms between slides, default 3500)
 *   className       (extra classes for the container)
 *   showDots        (show position dots, default true)
 *   pauseOnHover    (pause when mouse hovers, default true)
 *   showVideoBadge  (show "Video" tag during video slides, default true)
 *   fallbackIcon    (emoji shown if no media)
 */
export default function AutoCarousel({
  images = [],
  videos = [],
  interval = 3500,
  className = '',
  showDots = true,
  pauseOnHover = true,
  showVideoBadge = true,
  fallbackIcon = '📦',
}) {
  // Combine images and videos into one sequence
  const items = [
    ...images.map(function (url) { return { type: 'image', url: url } }),
    ...videos.map(function (url) { return { type: 'video', url: url } }),
  ]

  const [currentIndex, setCurrentIndex] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const intervalRef = useRef(null)

  // Reset to first slide when items change
  useEffect(function () {
    // setCurrentIndex(0)
  }, [items.length])

  // Auto-advance slides
  useEffect(function () {
    if (items.length <= 1 || isPaused) return

    intervalRef.current = setInterval(function () {
      setCurrentIndex(function (i) { return (i + 1) % items.length })
    }, interval)

    return function () {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [items.length, isPaused, interval])

  // No items — show empty state
  if (items.length === 0) {
    return (
      <div className={'flex items-center justify-center bg-gray-100 ' + className}>
        <span className="text-4xl opacity-40">{fallbackIcon}</span>
      </div>
    )
  }

  // Single item — no carousel logic needed
  if (items.length === 1) {
    const item = items[0]
    return (
      <div className={'relative overflow-hidden ' + className}>
        {item.type === 'video'
          ? (
            <video
              src={item.url}
              muted
              loop
              playsInline
              autoPlay
              className="w-full h-full object-cover"
            />
          )
          : (
            <img
              src={item.url}
              alt=""
              className="w-full h-full object-cover"
              loading="lazy"
            />
          )
        }
        {item.type === 'video' && showVideoBadge && (
          <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-sm text-white px-2 py-1 rounded-full text-xs font-bold flex items-center gap-1">
            <MdPlayCircle size={12} />
            Video
          </div>
        )}
      </div>
    )
  }

  const currentItem = items[currentIndex]

  return (
    <div
      className={'relative overflow-hidden ' + className}
      onMouseEnter={pauseOnHover ? function () { setIsPaused(true) } : undefined}
      onMouseLeave={pauseOnHover ? function () { setIsPaused(false) } : undefined}
    >
      {/* Slide with animation */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, scale: 1.08 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.96 }}
          transition={{ duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="absolute inset-0"
        >
          {currentItem.type === 'video'
            ? (
              <video
                key={'vid-' + currentIndex}
                src={currentItem.url}
                autoPlay
                muted
                loop
                playsInline
                className="w-full h-full object-cover"
              />
            )
            : (
              <img
                src={currentItem.url}
                alt=""
                className="w-full h-full object-cover"
                loading="lazy"
              />
            )
          }
        </motion.div>
      </AnimatePresence>

      {/* Video badge */}
      {showVideoBadge && currentItem.type === 'video' && (
        <motion.div
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          className="absolute top-3 right-3 z-20 bg-black/70 backdrop-blur-sm text-white px-2 py-1 rounded-full text-xs font-bold flex items-center gap-1 pointer-events-none"
        >
          <MdPlayCircle size={12} />
          Video
        </motion.div>
      )}

      {/* Pause indicator on hover */}
      {isPaused && (
        <motion.div
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          className="absolute top-3 left-3 z-20 bg-black/40 backdrop-blur-sm rounded-full p-1.5 pointer-events-none"
        >
          <MdPause size={12} className="text-white" />
        </motion.div>
      )}

      {/* Media counter */}
      <div className="absolute top-3 left-1/2 -translate-x-1/2 z-20 bg-black/40 backdrop-blur-sm text-white px-2 py-0.5 rounded-full text-[10px] font-bold pointer-events-none">
        {currentIndex + 1} / {items.length}
      </div>

      {/* Dot indicators */}
      {showDots && (
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex gap-1.5 bg-black/40 backdrop-blur-sm rounded-full px-2.5 py-1.5">
          {items.map(function (_, i) {
            return (
              <button
                key={i}
                onClick={function (e) {
                  e.stopPropagation()
                  e.preventDefault()
                  setCurrentIndex(i)
                }}
                className={'transition-all rounded-full ' +
                  (i === currentIndex
                    ? 'w-5 h-1.5 bg-primary'
                    : 'w-1.5 h-1.5 bg-white/70 hover:bg-white')}
                aria-label={'Go to slide ' + (i + 1)}
              />
            )
          })}
        </div>
      )}

      {/* Progress bar (subtle) */}
      {!isPaused && items.length > 1 && (
        <motion.div
          key={'progress-' + currentIndex}
          initial={{ width: '0%' }}
          animate={{ width: '100%' }}
          transition={{ duration: interval / 1000, ease: 'linear' }}
          className="absolute bottom-0 left-0 h-0.5 bg-primary z-10"
        />
      )}
    </div>
  )
}