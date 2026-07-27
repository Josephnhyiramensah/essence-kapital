import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { MdDelete, MdFilterList } from 'react-icons/md'
import { auditAPI } from '../../services/api'
import { useAuth } from '../../hooks/useAuth'
import { formatDateTime } from '../../utils/formatters'
import toast from 'react-hot-toast'

const actionColors = {
  create: 'bg-green-100 text-green-700',
  update: 'bg-blue-100 text-blue-700',
  delete: 'bg-red-100 text-red-700',
  login: 'bg-gray-100 text-gray-600',
  approve: 'bg-purple-100 text-purple-700',
  generate: 'bg-orange-100 text-orange-700',
}

export default function AuditLog() {
  const { can } = useAuth()
  const qc = useQueryClient()
  const [page, setPage] = useState(1)

  const { data, isLoading } = useQuery({
    queryKey: ['audit-log', page],
    queryFn: async function () { const res = await auditAPI.getAll({ page, limit: 50 }); return res.data },
  })

  const clearMutation = useMutation({
    mutationFn: auditAPI.clear,
    onSuccess: function () { qc.invalidateQueries({ queryKey: ['audit-log'] }); toast.success('Audit log cleared') },
  })

  const logs = data?.data || []
  const total = data?.total || 0

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black text-dark">Audit Log</h2>
          <p className="text-gray-400 text-sm">{total} total entries (auto-deleted after 90 days)</p>
        </div>
        {can('audit_log', 'delete') && (
          <button
            onClick={function () {
              if (window.confirm('Clear all audit logs? This cannot be undone.')) clearMutation.mutate()
            }}
            className="flex items-center gap-2 px-4 py-2.5 bg-red-50 text-red-500 rounded-xl font-semibold text-sm hover:bg-red-100 transition-colors"
          >
            <MdDelete size={18} />
            Clear Logs
          </button>
        )}
      </div>

      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {['User', 'Action', 'Resource', 'Date & Time', 'IP'].map(function (h) {
                  return <th key={h} className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {isLoading
                ? [1,2,3,4,5].map(function(i){
                    return <tr key={i}>{[1,2,3,4,5].map(function(j){return <td key={j} className="px-5 py-4"><div className="h-3 bg-gray-100 rounded animate-pulse"/></td>})}</tr>
                  })
                : logs.map(function (log) {
                    return (
                      <tr key={log._id} className="hover:bg-gray-50">
                        <td className="px-5 py-3.5">
                          <p className="font-medium text-dark text-sm">{log.user_name}</p>
                          <span className={'text-xs capitalize ' +
                            (log.user_role === 'superadmin' ? 'text-red-500' :
                             log.user_role === 'admin' ? 'text-blue-500' : 'text-gray-400')}>
                            {log.user_role}
                          </span>
                        </td>
                        <td className="px-5 py-3.5">
                          <span className={'badge text-xs ' + (actionColors[log.action] || 'bg-gray-100 text-gray-600')}>
                            {log.action}
                          </span>
                        </td>
                        <td className="px-5 py-3.5">
                          <span className="text-gray-600 text-sm">{log.resource}</span>
                          {log.resource_id && (
                            <p className="text-xs text-gray-400 font-mono">{log.resource_id.slice(-8)}</p>
                          )}
                        </td>
                        <td className="px-5 py-3.5 text-xs text-gray-400">{formatDateTime(log.createdAt)}</td>
                        <td className="px-5 py-3.5 text-xs text-gray-400 font-mono">{log.ip_address || '—'}</td>
                      </tr>
                    )
                  })
              }
            </tbody>
          </table>
        </div>
        {logs.length === 0 && !isLoading && (
          <div className="text-center py-12 text-gray-400">
            <p className="text-4xl mb-2">📋</p>
            <p>No activity logged yet</p>
          </div>
        )}
      </div>

      {total > 50 && (
        <div className="flex justify-center gap-3">
          <button onClick={function () { setPage(function(p){return Math.max(1,p-1)}) }} disabled={page===1} className="px-4 py-2 rounded-lg border border-gray-200 text-sm disabled:opacity-40">Previous</button>
          <span className="px-4 py-2 text-sm text-gray-500">Page {page}</span>
          <button onClick={function () { setPage(function(p){return p+1}) }} disabled={logs.length < 50} className="px-4 py-2 rounded-lg border border-gray-200 text-sm disabled:opacity-40">Next</button>
        </div>
      )}
    </div>
  )
}