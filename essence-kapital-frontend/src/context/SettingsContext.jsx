import { createContext, useContext } from 'react'
import { useQuery } from '@tanstack/react-query'
import { settingsAPI } from '../services/api'

export const SettingsContext = createContext(null)

export function useSettings() {
  return useContext(SettingsContext)
}

function injectTracking(settings) {
  if (settings.ga4_measurement_id && !window._ga4Loaded) {
    window._ga4Loaded = true
    const s = document.createElement('script')
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + settings.ga4_measurement_id
    s.async = true
    document.head.appendChild(s)
    window.dataLayer = window.dataLayer || []
    window.gtag = function () { window.dataLayer.push(arguments) }
    window.gtag('js', new Date())
    window.gtag('config', settings.ga4_measurement_id)
  }
 
}

export function SettingsProvider({ children }) {
  const { data, isLoading } = useQuery({
    queryKey: ['settings'],
    queryFn: async function () {
      const res = await settingsAPI.get()
      return res.data.data
    },
    staleTime: 1000 * 60 * 10,
  })

  if (data) injectTracking(data)

  const value = {
    settings: data || {},
    isLoading,
    companyName: data?.name || 'Essence Kapital',
    whatsapp: data?.whatsapp || '',
    currency: data?.currency || 'GHS',
    deliveryFee: data?.default_delivery_fee || 0,
    freeDeliveryThreshold: data?.free_delivery_threshold || 0,
    taxRate: data?.tax_rate || 0,
    primaryColor: data?.primary_color || '#FF5500',
    maintenanceMode: data?.maintenance_mode || false,
    announcement: data?.announcement_banner || null,
    socialLinks: data?.social_links || [],
  }

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  )
}