import { useState, useRef, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { MdAdd, MdClose, MdBlock, MdDelete, MdMoreVert, MdCheckCircle } from 'react-icons/md'
import { authAPI } from '../../services/api'
import { useAuth } from '../../hooks/useAuth'
import { formatDateTime } from '../../utils/formatters'
import toast from 'react-hot-toast'

const roleColors = {
  superadmin: 'bg-red-100 text-red-700',
  admin: 'bg-blue-100 text-blue-700',
  staff: 'bg-gray-100 text-gray-600',
  customer: 'bg-green-100 text-green-700',
}

const emptyForm = {
  name: '',
  email: '',
  password: '',
  role: 'staff',
}

export default function UserManager() {
  const { can, user: currentUser } = useAuth()
  const qc = useQueryClient()
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(emptyForm)

  const { data, isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: async function () {
      const res = await authAPI.getUsers()
      return res.data.data
    },
  })

  const createMutation = useMutation({
    mutationFn: authAPI.createUser,
    onSuccess: function () {
      qc.invalidateQueries({ queryKey: ['users'] })
      toast.success('User created successfully')
      setShowForm(false)
      setForm(emptyForm)
    },
    onError: function (err) {
      toast.error(err.response?.data?.message || 'Failed to create user')
    },
  })

  const deactivateMutation = useMutation({
    mutationFn: authAPI.deactivateUser,
    onSuccess: function () {
      qc.invalidateQueries({ queryKey: ['users'] })
      toast.success('User deactivated')
    },
    onError: function () { toast.error('Failed to deactivate') },
  })

  const deleteMutation = useMutation({
    mutationFn: authAPI.deleteUser,
    onSuccess: function () {
      qc.invalidateQueries({ queryKey: ['users'] })
      toast.success('User deleted')
    },
    onError: function (err) {
      toast.error(err.response?.data?.message || 'Failed to delete')
    },
  })

  const activateMutation = useMutation({
    mutationFn: function (id) { return authAPI.updateUser(id, { is_active: true }) },
    onSuccess: function () {
      qc.invalidateQueries({ queryKey: ['users'] })
      toast.success('User reactivated')
    },
    onError: function () { toast.error('Failed to reactivate') },
  })

  const promoteMutation = useMutation({
    mutationFn: function (data) { return authAPI.updateUser(data.id, { role: data.role }) },
    onSuccess: function (_, data) {
      qc.invalidateQueries({ queryKey: ['users'] })
      toast.success('Role updated to ' + data.role)
    },
    onError: function () { toast.error('Failed to update role') },
  })

  const [openMenuId, setOpenMenuId] = useState(null)
  const menuRef = useRef(null)

  useEffect(function () {
    function handleClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpenMenuId(null)
      }
    }
    if (openMenuId) {
      document.addEventListener('mousedown', handleClickOutside)
      return function () { document.removeEventListener('mousedown', handleClickOutside) }
    }
  }, [openMenuId])

  const users = data || []

  function update(key, value) {
    setForm(function (p) { return { ...p, [key]: value } })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black text-dark">Team Members</h2>
          <p className="text-gray-400 text-sm">{users.length} users</p>
        </div>
        {can('users', 'create') && (
          <button
            onClick={function () { setShowForm(true) }}
            className="btn-primary flex items-center gap-2"
          >
            <MdAdd size={20} />
            Add User
          </button>
        )}
      </div>

      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {['User', 'Role', 'Status', 'Last Login', 'Actions'].map(function (h) {
                  return (
                    <th key={h} className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                      {h}
                    </th>
                  )
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {isLoading
                ? [1, 2, 3].map(function (i) {
                    return (
                      <tr key={i}>
                        {[1, 2, 3, 4, 5].map(function (j) {
                          return (
                            <td key={j} className="px-5 py-4">
                              <div className="h-3 bg-gray-100 rounded animate-pulse" />
                            </td>
                          )
                        })}
                      </tr>
                    )
                  })
                : users.map(function (u) {
                    const isMe = u._id === currentUser?._id
                    const isSuperAdmin = u.role === 'superadmin'

                    return (
                      <tr key={u._id} className={'hover:bg-gray-50 ' + (!u.is_active ? 'opacity-50' : '')}>

                        {/* User */}
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                              <span className="text-primary font-bold text-sm">
                                {u.name.charAt(0).toUpperCase()}
                              </span>
                            </div>
                            <div>
                              <p className="font-bold text-dark text-sm">
                                {u.name}{' '}
                                {isMe && <span className="text-xs text-gray-400">(you)</span>}
                              </p>
                              <p className="text-xs text-gray-400">{u.email}</p>
                            </div>
                          </div>
                        </td>

                        {/* Role */}
                        <td className="px-5 py-4">
                          <span className={'badge ' + (roleColors[u.role] || 'bg-gray-100 text-gray-600')}>
                            {u.role}
                          </span>
                        </td>

                        {/* Status */}
                        <td className="px-5 py-4">
                          <span className={'text-xs font-semibold ' + (u.is_active ? 'text-green-600' : 'text-red-500')}>
                            {u.is_active ? '● Active' : '● Inactive'}
                          </span>
                        </td>

                        {/* Last Login */}
                        <td className="px-5 py-4 text-xs text-gray-400">
                          {u.last_login ? formatDateTime(u.last_login) : 'Never'}
                        </td>

                        {/* Actions */}
                        <td className="px-5 py-4">
                          {isMe
                            ? <span className="text-xs text-gray-300">—</span>
                            : isSuperAdmin
                            ? (
                              <span
                                className="text-xs text-gray-400 italic"
                                title="Superadmins are protected and can only be removed via the database"
                              >
                                🔒 Protected
                              </span>
                            )
                            : (
                              <div className="relative inline-block" ref={openMenuId === u._id ? menuRef : null}>
                                <button
                                  onClick={function () {
                                    setOpenMenuId(function (prev) { return prev === u._id ? null : u._id })
                                  }}
                                  className="p-1.5 text-gray-400 hover:text-dark hover:bg-gray-100 rounded-lg transition-colors"
                                  title="Actions"
                                >
                                  <MdMoreVert size={18} />
                                </button>

                                <AnimatePresence>
                                  {openMenuId === u._id && (
                                    <motion.div
                                      initial={{ opacity: 0, y: 6, scale: 0.96 }}
                                      animate={{ opacity: 1, y: 0, scale: 1 }}
                                      exit={{ opacity: 0, y: 6, scale: 0.96 }}
                                      transition={{ duration: 0.12 }}
                                      className="absolute right-0 top-full mt-1 w-48 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-30 py-1"
                                    >
                                      {can('users', 'update') && u.role === 'staff' && (
                                        <button
                                          onClick={function () {
                                            setOpenMenuId(null)
                                            if (window.confirm('Promote ' + u.name + ' to Admin?')) {
                                              promoteMutation.mutate({ id: u._id, role: 'admin' })
                                            }
                                          }}
                                          className="w-full text-left px-3.5 py-2.5 text-sm text-gray-700 hover:bg-primary-50 hover:text-primary flex items-center gap-2.5 transition-colors"
                                        >
                                          <MdCheckCircle size={16} />
                                          Promote to Admin
                                        </button>
                                      )}

                                      {can('users', 'update') && u.role === 'admin' && currentUser?.role === 'superadmin' && (
                                        <button
                                          onClick={function () {
                                            setOpenMenuId(null)
                                            if (window.confirm('Promote ' + u.name + ' to Superadmin?')) {
                                              promoteMutation.mutate({ id: u._id, role: 'superadmin' })
                                            }
                                          }}
                                          className="w-full text-left px-3.5 py-2.5 text-sm text-gray-700 hover:bg-primary-50 hover:text-primary flex items-center gap-2.5 transition-colors"
                                        >
                                          <MdCheckCircle size={16} />
                                          Promote to Superadmin
                                        </button>
                                      )}

                                      {can('users', 'deactivate') && u.is_active && (
                                        <button
                                          onClick={function () {
                                            setOpenMenuId(null)
                                            if (window.confirm('Deactivate ' + u.name + '?')) {
                                              deactivateMutation.mutate(u._id)
                                            }
                                          }}
                                          className="w-full text-left px-3.5 py-2.5 text-sm text-gray-700 hover:bg-yellow-50 hover:text-yellow-700 flex items-center gap-2.5 transition-colors"
                                        >
                                          <MdBlock size={16} />
                                          Deactivate
                                        </button>
                                      )}

                                      {can('users', 'deactivate') && !u.is_active && (
                                        <button
                                          onClick={function () {
                                            setOpenMenuId(null)
                                            activateMutation.mutate(u._id)
                                          }}
                                          className="w-full text-left px-3.5 py-2.5 text-sm text-gray-700 hover:bg-green-50 hover:text-green-700 flex items-center gap-2.5 transition-colors"
                                        >
                                          <MdCheckCircle size={16} />
                                          Reactivate
                                        </button>
                                      )}

                                      {can('users', 'delete') && (
                                        <div className="border-t border-gray-100 mt-1 pt-1">
                                          <button
                                            onClick={function () {
                                              setOpenMenuId(null)
                                              if (window.confirm('Permanently delete ' + u.name + '?')) {
                                                deleteMutation.mutate(u._id)
                                              }
                                            }}
                                            className="w-full text-left px-3.5 py-2.5 text-sm text-red-500 hover:bg-red-50 flex items-center gap-2.5 transition-colors font-medium"
                                          >
                                            <MdDelete size={16} />
                                            Delete
                                          </button>
                                        </div>
                                      )}
                                    </motion.div>
                                  )}
                                </AnimatePresence>
                              </div>
                            )
                          }
                        </td>
                      </tr>
                    )
                  })
              }
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Add User Modal ── */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={function () { setShowForm(false) }}
            className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={function (e) { e.stopPropagation() }}
              className="bg-white rounded-3xl w-full max-w-md p-6"
            >
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-black text-dark text-lg">Add Team Member</h3>
                <button
                  onClick={function () { setShowForm(false) }}
                  className="p-2 hover:bg-gray-100 rounded-xl"
                >
                  <MdClose size={20} />
                </button>
              </div>

              <form
                onSubmit={function (e) { e.preventDefault(); createMutation.mutate(form) }}
                className="space-y-4"
              >
                {/* Name */}
                <div>
                  <label className="text-sm font-semibold text-gray-700 block mb-1.5">
                    Full Name <span className="text-primary">*</span>
                  </label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={function (e) { update('name', e.target.value) }}
                    placeholder="e.g. Joe Mensah"
                    className="input-field"
                    required
                  />
                </div>

                {/* Email */}
                <div>
                  <label className="text-sm font-semibold text-gray-700 block mb-1.5">
                    Email <span className="text-primary">*</span>
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={function (e) { update('email', e.target.value) }}
                    placeholder="joe@essencekapital.com"
                    className="input-field"
                    required
                  />
                </div>

                {/* Password */}
                <div>
                  <label className="text-sm font-semibold text-gray-700 block mb-1.5">
                    Password <span className="text-primary">*</span>
                  </label>
                  <input
                    type="password"
                    value={form.password}
                    onChange={function (e) { update('password', e.target.value) }}
                    placeholder="Min 8 characters"
                    className="input-field"
                    required
                    minLength={8}
                  />
                  <p className="text-xs text-gray-400 mt-1.5">
                    Share these credentials with the user. They can change the password later.
                  </p>
                </div>

                {/* Role */}
                <div>
                  <label className="text-sm font-semibold text-gray-700 block mb-2">
                    Role <span className="text-primary">*</span>
                  </label>
                  <div className="flex gap-2">
                    {[
                      'staff',
                      'admin',
                      ...(currentUser?.role === 'superadmin' ? ['superadmin'] : []),
                    ].map(function (role) {
                      return (
                        <button
                          key={role}
                          type="button"
                          onClick={function () { update('role', role) }}
                          className={'flex-1 py-2.5 rounded-xl text-sm font-semibold border-2 capitalize transition-all ' +
                            (form.role === role
                              ? 'bg-primary text-white border-primary'
                              : 'border-gray-200 text-gray-500 hover:border-primary')}
                        >
                          {role}
                        </button>
                      )
                    })}
                  </div>
                  <p className="text-xs text-gray-400 mt-2 leading-relaxed">
                    <strong>Staff:</strong> view & update orders/quotes only.<br />
                    <strong>Admin:</strong> full content management.<br />
                    <strong>Superadmin:</strong> everything including settings & users.
                  </p>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={createMutation.isPending}
                    className="btn-primary flex-1 py-3"
                  >
                    {createMutation.isPending ? 'Creating...' : 'Add Team Member'}
                  </button>
                  <button
                    type="button"
                    onClick={function () { setShowForm(false) }}
                    className="btn-outline px-5"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}