import { useState } from 'react'
import { MdClose } from 'react-icons/md'
import { useSettings } from '../../hooks/useSettings'

export default function AnnouncementBar() {
  const { announcement } = useSettings()
  const [dismissed, setDismissed] = useState(false)

  if (!announcement?.is_active || !announcement?.text || dismissed) return null

  return (
    <div
      className="w-full py-2.5 px-4 text-center text-sm font-medium relative"
      style={{
        backgroundColor: announcement.bg_color || '#FF5500',
        color: announcement.text_color || '#ffffff',
      }}
    >
      {announcement.text}
      <button
        onClick={function () { setDismissed(true) }}
        className="absolute right-4 top-1/2 -translate-y-1/2 opacity-70 hover:opacity-100"
      >
        <MdClose size={16} />
      </button>
    </div>
  )
}