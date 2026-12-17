import { createContext, useContext, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { settingsAPI } from '../services/api'
import { loadTracking, CONSENT_EVENT } from '../utils/tracking'

export const SettingsContext = createContext(null)

export function useSettings() {
  return useContext(SettingsContext)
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

  // Analytics and pixels load only once the visitor accepts cookies,
  // either from an earlier visit or when they click Accept.
  useEffect(function () {
    if (!data) return
    loadTracking(data)
    function onConsent() { loadTracking(data) }
    window.addEventListener(CONSENT_EVENT, onConsent)
    return function () { window.removeEventListener(CONSENT_EVENT, onConsent) }
  }, [data])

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