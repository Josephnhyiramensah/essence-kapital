import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Helmet } from 'react-helmet-async'
import { settingsAPI } from '../services/api'
import { formatDate } from '../utils/formatters'

export default function TermsConditions() {
  const { data, isLoading } = useQuery({
    queryKey: ['legal', 'terms-and-conditions'],
    queryFn: async function () {
      const res = await settingsAPI.getLegalPage('terms-and-conditions')
      return res.data.data
    },
  })

  return (
    <>
      <Helmet><title>Terms & Conditions — Essence Kapital</title></Helmet>
      <div className="min-h-screen pt-24 pb-16 bg-gray-50">
        <div className="container-main max-w-3xl">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="flex gap-2 text-sm text-gray-400 mb-6">
              <Link to="/" className="hover:text-primary">Home</Link>
              <span>/</span>
              <span className="text-dark">Terms & Conditions</span>
            </div>
            {data?.last_updated && (
              <p className="text-xs text-gray-400 mb-6">Last updated: {formatDate(data.last_updated)}</p>
            )}
            <div className="bg-white rounded-3xl p-8 md:p-12 border border-gray-100 shadow-sm">
              {isLoading
                ? <div className="animate-pulse space-y-4">{[1,2,3,4].map(function(i){return <div key={i} className="h-4 bg-gray-200 rounded"/>})}</div>
                : <div className="prose prose-gray max-w-none" dangerouslySetInnerHTML={{ __html: data?.content || '' }} />
              }
            </div>
          </motion.div>
        </div>
      </div>
    </>
  )
}