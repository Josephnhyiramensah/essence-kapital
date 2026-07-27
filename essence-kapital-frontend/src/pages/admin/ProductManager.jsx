import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { MdAdd, MdClose, MdEdit, MdDelete, MdSearch, MdStar, MdCategory } from 'react-icons/md'
import { shopAPI } from '../../services/api'
import { useAuth } from '../../hooks/useAuth'
import { formatCurrency } from '../../utils/formatters'
import toast from 'react-hot-toast'

const pricingTypes = ['FIXED', 'PER_LENGTH', 'PER_SQM', 'QUOTE_ONLY', 'RANGE']

const emptyForm = {
  name: '', description: '', short_description: '',
  category: '', sku: '',
  pricing: { pricing_type: 'FIXED', base_price: '', min_price: '', max_price: '', unit_label: '', notes: '' },
  is_active: true, is_featured: false, tags: '',
}

export default function ProductManager() {
  const { can } = useAuth()
  const qc = useQueryClient()
  const [showForm, setShowForm] = useState(false)
  const [showCatForm, setShowCatForm] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState('all')
  const [images, setImages] = useState([])
  const [newCatName, setNewCatName] = useState('')
  const [newCatDesc, setNewCatDesc] = useState('')

  const { data: catsData, refetch: refetchCats } = useQuery({
    queryKey: ['shop-categories'],
    queryFn: async function () {
      const res = await shopAPI.getCategories()
      return res.data.data
    },
  })

  const { data: productsData, isLoading } = useQuery({
    queryKey: ['products-admin', activeCategory, search],
    queryFn: async function () {
      const params = { limit: 50 }
      if (activeCategory !== 'all') params.category = activeCategory
      if (search) params.search = search
      const res = await shopAPI.getProducts(params)
      return res.data.data
    },
  })

  const createCatMutation = useMutation({
    mutationFn: function (data) { return shopAPI.createCategory(data) },
    onSuccess: function () {
      refetchCats()
      toast.success('Category created')
      setNewCatName('')
      setNewCatDesc('')
      setShowCatForm(false)
    },
    onError: function () { toast.error('Failed to create category') },
  })

  const deleteCatMutation = useMutation({
    mutationFn: shopAPI.deleteCategory,
    onSuccess: function () { refetchCats(); toast.success('Category deleted') },
    onError: function () { toast.error('Cannot delete — category may have products') },
  })

  const saveMutation = useMutation({
  mutationFn: async function (data) {
    const formData = new FormData()

    // Append simple fields directly
    formData.append('name', data.name || '')
    formData.append('description', data.description || '')
    formData.append('short_description', data.short_description || '')
    formData.append('category', data.category || '')
    formData.append('sku', data.sku || '')
    formData.append('is_active', data.is_active ? 'true' : 'false')
    formData.append('is_featured', data.is_featured ? 'true' : 'false')

    // Stringify objects/arrays
    formData.append('pricing', JSON.stringify(data.pricing || {}))
    formData.append('tags', JSON.stringify(data.tags || []))

    // Append actual file objects (NOT stringified)
    if (images && images.length > 0) {
      images.forEach(function (file) {
        formData.append('images', file)
      })
    }

    if (editing) {
      return shopAPI.updateProduct(editing._id, formData)
    }
    return shopAPI.createProduct(formData)
  },
  onSuccess: function () {
    qc.invalidateQueries({ queryKey: ['products-admin'] })
    toast.success(editing ? 'Product updated' : 'Product created')
    setShowForm(false)
    setEditing(null)
    setForm(emptyForm)
    setImages([])
  },
  onError: function (err) {
    toast.error(err.response?.data?.message || 'Failed to save product')
  },
})

  const deleteMutation = useMutation({
    mutationFn: shopAPI.deleteProduct,
    onSuccess: function () {
      qc.invalidateQueries({ queryKey: ['products-admin'] })
      toast.success('Product deleted')
    },
  })

  const categories = catsData || []
  const products = productsData || []

  function openEdit(product) {
    setEditing(product)
    setForm({
      name: product.name || '',
      description: product.description || '',
      short_description: product.short_description || '',
      category: product.category?._id || product.category || '',
      sku: product.sku || '',
      pricing: product.pricing || emptyForm.pricing,
      is_active: product.is_active !== false,
      is_featured: product.is_featured || false,
      tags: (product.tags || []).join(', '),
    })
    setShowForm(true)
  }

  function handlePricingChange(field, value) {
    setForm(function (prev) {
      return { ...prev, pricing: { ...prev.pricing, [field]: value } }
    })
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!form.name) { toast.error('Product name is required'); return }
    if (!form.category) { toast.error('Please select a category'); return }
    const data = {
      ...form,
      tags: typeof form.tags === 'string'
        ? form.tags.split(',').map(function (t) { return t.trim() }).filter(Boolean)
        : form.tags,
    }
    saveMutation.mutate(data)
  }

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black text-dark">Products</h2>
          <p className="text-gray-400 text-sm">{products.length} products</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={function () { setShowCatForm(true) }}
            className="btn-outline flex items-center gap-2 text-sm"
          >
            <MdCategory size={18} />
            Manage Categories
          </button>
          {can('shop', 'create') && (
            <button
              onClick={function () { setShowForm(true); setEditing(null); setForm(emptyForm) }}
              className="btn-primary flex items-center gap-2"
            >
              <MdAdd size={20} />
              Add Product
            </button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap items-center">
        <div className="relative">
          <MdSearch size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={function (e) { setSearch(e.target.value) }}
            placeholder="Search products..."
            className="pl-8 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary w-48"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={function () { setActiveCategory('all') }}
            className={'px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ' +
              (activeCategory === 'all' ? 'bg-primary text-white' : 'bg-gray-100 text-gray-500')}
          >
            All
          </button>
          {categories.map(function (cat) {
            return (
              <button
                key={cat._id}
                onClick={function () { setActiveCategory(cat._id) }}
                className={'px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ' +
                  (activeCategory === cat._id ? 'bg-primary text-white' : 'bg-gray-100 text-gray-500')}
              >
                {cat.name}
              </button>
            )
          })}
        </div>
      </div>

      {/* Products grid */}
      {isLoading
        ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map(function (i) {
              return <div key={i} className="bg-white rounded-xl h-48 animate-pulse border border-gray-100" />
            })}
          </div>
        )
        : products.length === 0
        ? (
          <div className="text-center py-16 bg-white rounded-xl border border-gray-100">
            <div className="text-6xl mb-4">📦</div>
            <h3 className="font-black text-dark mb-2">No Products Yet</h3>
            <p className="text-gray-400 text-sm mb-5">
              {categories.length === 0
                ? 'First create categories using "Manage Categories" button above, then add products.'
                : 'Add your first product to start selling'
              }
            </p>
            {categories.length === 0 && (
              <button
                onClick={function () { setShowCatForm(true) }}
                className="btn-outline text-sm"
              >
                <MdCategory size={16} />
                Create First Category
              </button>
            )}
          </div>
        )
        : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {products.map(function (product) {
              return (
                <div key={product._id} className="bg-white rounded-xl border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
                  <div className="relative h-36 bg-gray-100">
                    {product.thumbnail
                      ? <img src={product.thumbnail} alt={product.name} className="w-full h-full object-cover" />
                      : <div className="w-full h-full flex items-center justify-center text-3xl">📦</div>
                    }
                    <div className="absolute top-2 right-2 flex gap-1">
                      {product.is_featured && (
                        <span className="w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center">
                          <MdStar size={14} className="text-white" />
                        </span>
                      )}
                      {!product.is_active && (
                        <span className="bg-red-500 text-white text-xs px-1.5 rounded-full">Off</span>
                      )}
                    </div>
                  </div>
                  <div className="p-3">
                    <p className="font-bold text-dark text-sm truncate mb-0.5">{product.name}</p>
                    <p className="text-xs text-primary font-semibold mb-2">
                      {product.pricing?.pricing_type === 'QUOTE_ONLY'
                        ? 'Quote Only'
                        : formatCurrency(product.pricing?.base_price)
                      }
                    </p>
                    <div className="flex gap-2">
                      {can('shop', 'update') && (
                        <button
                          onClick={function () { openEdit(product) }}
                          className="flex-1 flex items-center justify-center gap-1 py-1.5 text-xs font-semibold bg-gray-100 hover:bg-primary-50 hover:text-primary rounded-lg transition-colors"
                        >
                          <MdEdit size={14} />
                          Edit
                        </button>
                      )}
                      {can('shop', 'delete') && (
                        <button
                          onClick={function () {
                            if (window.confirm('Delete this product?')) deleteMutation.mutate(product._id)
                          }}
                          className="p-1.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <MdDelete size={16} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )
      }

      {/* ── MANAGE CATEGORIES MODAL ── */}
      <AnimatePresence>
        {showCatForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={function () { setShowCatForm(false) }}
            className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={function (e) { e.stopPropagation() }}
              className="bg-white rounded-3xl w-full max-w-md max-h-[80vh] flex flex-col"
            >
              <div className="p-6 border-b border-gray-100 flex items-center justify-between flex-shrink-0">
                <h3 className="font-black text-dark text-lg">Manage Categories</h3>
                <button onClick={function () { setShowCatForm(false) }} className="p-2 hover:bg-gray-100 rounded-xl">
                  <MdClose size={20} />
                </button>
              </div>

              {/* Add new category */}
              <div className="p-6 border-b border-gray-100 flex-shrink-0">
                <p className="text-sm font-semibold text-dark mb-3">Add New Category</p>
                <div className="flex gap-2">
                  <input
                    value={newCatName}
                    onChange={function (e) { setNewCatName(e.target.value) }}
                    placeholder="Category name e.g. Windows & Doors"
                    className="input-field flex-1 text-sm"
                  />
                  <button
                    onClick={function () {
                      if (!newCatName.trim()) { toast.error('Enter a category name'); return }
                      createCatMutation.mutate({ name: newCatName.trim(), description: newCatDesc })
                    }}
                    disabled={createCatMutation.isPending}
                    className="btn-primary text-sm px-5 flex-shrink-0"
                  >
                    {createCatMutation.isPending ? '...' : 'Add'}
                  </button>
                </div>
                <input
                  value={newCatDesc}
                  onChange={function (e) { setNewCatDesc(e.target.value) }}
                  placeholder="Description (optional)"
                  className="input-field text-sm mt-2"
                />
              </div>

              {/* Existing categories */}
              <div className="flex-1 overflow-y-auto p-6">
                <p className="text-sm font-semibold text-dark mb-3">
                  Existing Categories ({categories.length})
                </p>
                {categories.length === 0
                  ? (
                    <div className="text-center py-8 text-gray-400">
                      <MdCategory size={32} className="mx-auto mb-2 opacity-30" />
                      <p className="text-sm">No categories yet. Add one above.</p>
                    </div>
                  )
                  : (
                    <div className="space-y-2">
                      {categories.map(function (cat) {
                        return (
                          <div key={cat._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                            <div>
                              <p className="font-semibold text-dark text-sm">{cat.name}</p>
                              {cat.description && (
                                <p className="text-xs text-gray-400">{cat.description}</p>
                              )}
                            </div>
                            <button
                              onClick={function () {
                                if (window.confirm('Delete "' + cat.name + '"? Products in this category may be affected.')) {
                                  deleteCatMutation.mutate(cat._id)
                                }
                              }}
                              className="p-1.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors flex-shrink-0"
                            >
                              <MdDelete size={16} />
                            </button>
                          </div>
                        )
                      })}
                    </div>
                  )
                }
              </div>

              <div className="p-4 border-t border-gray-100 flex-shrink-0">
                <button
                  onClick={function () { setShowCatForm(false) }}
                  className="btn-primary w-full py-3"
                >
                  Done
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── ADD/EDIT PRODUCT MODAL ── */}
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
              className="bg-white rounded-3xl w-full max-w-2xl max-h-[90vh] flex flex-col"
            >
              <div className="p-6 border-b border-gray-100 flex items-center justify-between flex-shrink-0">
                <h3 className="font-black text-dark text-lg">
                  {editing ? 'Edit Product' : 'Add Product'}
                </h3>
                <button onClick={function () { setShowForm(false) }} className="p-2 hover:bg-gray-100 rounded-xl">
                  <MdClose size={20} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="md:col-span-2">
                    <label className="text-sm font-semibold text-gray-700 block mb-1.5">
                      Product Name <span className="text-primary">*</span>
                    </label>
                    <input
                      value={form.name}
                      onChange={function (e) { setForm(function (p) { return { ...p, name: e.target.value } }) }}
                      placeholder="e.g. KS50 Aluminum Sliding Window"
                      className="input-field"
                      required
                    />
                  </div>

                  <div>
                    <label className="text-sm font-semibold text-gray-700 block mb-1.5">
                      Category <span className="text-primary">*</span>
                    </label>
                    {categories.length === 0
                      ? (
                        <div className="input-field bg-yellow-50 border-yellow-200 text-yellow-700 text-sm">
                          No categories yet —{' '}
                          <button
                            type="button"
                            onClick={function () { setShowForm(false); setShowCatForm(true) }}
                            className="underline font-semibold"
                          >
                            create one first
                          </button>
                        </div>
                      )
                      : (
                        <select
                          value={form.category}
                          onChange={function (e) { setForm(function (p) { return { ...p, category: e.target.value } }) }}
                          className="input-field"
                          required
                        >
                          <option value="">Select category...</option>
                          {categories.map(function (cat) {
                            return <option key={cat._id} value={cat._id}>{cat.name}</option>
                          })}
                        </select>
                      )
                    }
                  </div>

                  <div>
                    <label className="text-sm font-semibold text-gray-700 block mb-1.5">SKU</label>
                    <input
                      value={form.sku}
                      onChange={function (e) { setForm(function (p) { return { ...p, sku: e.target.value } }) }}
                      placeholder="Optional product code"
                      className="input-field"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="text-sm font-semibold text-gray-700 block mb-1.5">Short Description</label>
                    <input
                      value={form.short_description}
                      onChange={function (e) { setForm(function (p) { return { ...p, short_description: e.target.value } }) }}
                      placeholder="Brief product description shown in listings"
                      className="input-field"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="text-sm font-semibold text-gray-700 block mb-1.5">Full Description</label>
                    <textarea
                      value={form.description}
                      onChange={function (e) { setForm(function (p) { return { ...p, description: e.target.value } }) }}
                      placeholder="Detailed product description..."
                      rows={3}
                      className="input-field resize-none"
                    />
                  </div>
                </div>

                {/* Pricing */}
                <div className="bg-gray-50 rounded-2xl p-5">
                  <h4 className="font-bold text-dark mb-4">Pricing</h4>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-4">
                    {pricingTypes.map(function (type) {
                      return (
                        <button
                          key={type}
                          type="button"
                          onClick={function () { handlePricingChange('pricing_type', type) }}
                          className={'px-3 py-2 rounded-xl text-xs font-semibold border-2 transition-all ' +
                            (form.pricing.pricing_type === type
                              ? 'bg-primary text-white border-primary'
                              : 'border-gray-200 text-gray-500 hover:border-primary')}
                        >
                          {type}
                        </button>
                      )
                    })}
                  </div>

                  {form.pricing.pricing_type !== 'QUOTE_ONLY' && (
                    <div className="grid grid-cols-2 gap-3">
                      {form.pricing.pricing_type === 'RANGE'
                        ? (
                          <>
                            <div>
                              <label className="text-xs text-gray-500 block mb-1">Min Price (GHS)</label>
                              <input
                                type="number"
                                value={form.pricing.min_price}
                                onChange={function (e) { handlePricingChange('min_price', e.target.value) }}
                                className="input-field text-sm"
                                placeholder="0"
                              />
                            </div>
                            <div>
                              <label className="text-xs text-gray-500 block mb-1">Max Price (GHS)</label>
                              <input
                                type="number"
                                value={form.pricing.max_price}
                                onChange={function (e) { handlePricingChange('max_price', e.target.value) }}
                                className="input-field text-sm"
                                placeholder="0"
                              />
                            </div>
                          </>
                        )
                        : (
                          <div>
                            <label className="text-xs text-gray-500 block mb-1">Base Price (GHS)</label>
                            <input
                              type="number"
                              value={form.pricing.base_price}
                              onChange={function (e) { handlePricingChange('base_price', e.target.value) }}
                              className="input-field text-sm"
                              placeholder="0"
                            />
                          </div>
                        )
                      }
                      <div>
                        <label className="text-xs text-gray-500 block mb-1">Unit Label</label>
                        <input
                          value={form.pricing.unit_label}
                          onChange={function (e) { handlePricingChange('unit_label', e.target.value) }}
                          className="input-field text-sm"
                          placeholder="e.g. per m², per 6m"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Images */}
                <div>
                  <label className="text-sm font-semibold text-gray-700 block mb-1.5">Product Images</label>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={function (e) { setImages(Array.from(e.target.files)) }}
                    className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-primary-50 file:text-primary file:font-semibold hover:file:bg-primary-100"
                  />
                  {editing && editing.images && editing.images.length > 0 && (
                    <div className="flex gap-2 mt-3 flex-wrap">
                      {editing.images.map(function (img, i) {
                        return <img key={i} src={img} alt="" className="w-16 h-12 object-cover rounded-lg" />
                      })}
                    </div>
                  )}
                </div>

                {/* Tags + toggles */}
                <div className="grid grid-cols-2 gap-5">
                  <div>
                    <label className="text-sm font-semibold text-gray-700 block mb-1.5">Tags</label>
                    <input
                      value={form.tags}
                      onChange={function (e) { setForm(function (p) { return { ...p, tags: e.target.value } }) }}
                      placeholder="aluminum, window (comma-separated)"
                      className="input-field text-sm"
                    />
                  </div>
                  <div className="flex flex-col gap-3 pt-6">
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.is_active}
                        onChange={function (e) { setForm(function (p) { return { ...p, is_active: e.target.checked } }) }}
                        className="w-4 h-4 accent-primary"
                      />
                      <span className="text-sm font-medium text-dark">Active (visible in shop)</span>
                    </label>
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.is_featured}
                        onChange={function (e) { setForm(function (p) { return { ...p, is_featured: e.target.checked } }) }}
                        className="w-4 h-4 accent-primary"
                      />
                      <span className="text-sm font-medium text-dark">Featured on homepage</span>
                    </label>
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={saveMutation.isPending}
                    className="btn-primary flex-1 py-3"
                  >
                    {saveMutation.isPending ? 'Saving...' : (editing ? 'Update Product' : 'Create Product')}
                  </button>
                  <button
                    type="button"
                    onClick={function () { setShowForm(false) }}
                    className="btn-outline px-6"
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