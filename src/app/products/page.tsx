'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { toast } from 'sonner'
import { formatCurrency } from '@/lib/utils'

export default function ProductsPage() {
  const [products, setProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [search, setSearch] = useState('')
  const [form, setForm] = useState({
    name: '', sku: '', costPrice: 0, salePrice: 0,
    category: 'General', unit: 'PCS',
    procurementStrategy: 'MTS', procurementType: 'PURCHASE',
    vendorId: '', onHandQty: 0,
  })
  const [vendors, setVendors] = useState<any[]>([])

  const fetchProducts = useCallback(() => {
    fetch(`/api/products?search=${search}`)
      .then(r => r.json())
      .then(setProducts)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [search])

  useEffect(() => {
    fetchProducts()
  }, [fetchProducts])

  useEffect(() => {
    fetch('/api/vendors').then(r => r.json()).then(setVendors)
  }, [])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (!res.ok) {
        const err = await res.json()
        toast.error(err.error)
        return
      }
      toast.success('Product created!')
      setShowForm(false)
      setForm({ name: '', sku: '', costPrice: 0, salePrice: 0, category: 'General', unit: 'PCS', procurementStrategy: 'MTS', procurementType: 'PURCHASE', vendorId: '', onHandQty: 0 })
      fetchProducts()
    } catch (err) {
      toast.error('Failed to create product')
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: 'DELETE',
      })
      if (!res.ok) {
        const err = await res.json()
        toast.error(err.error || 'Failed to delete product')
        return
      }
      toast.success('Product deleted!')
      fetchProducts()
    } catch (err) {
      toast.error('Failed to delete product')
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Products</h1>
          <p className="text-sm text-slate-500 mt-1">Manage finished goods and raw materials</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2.5 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl text-sm font-semibold hover:from-blue-600 hover:to-indigo-700 transition-all shadow-lg shadow-blue-500/20"
        >
          + New Product
        </button>
      </div>

      {/* Create Form */}
      {showForm && (
        <div className="bg-white rounded-xl border border-slate-200/60 p-6 animate-fade-in">
          <h3 className="font-semibold text-slate-800 mb-4">Create New Product</h3>
          <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Product Name *</label>
              <input value={form.name} onChange={e => setForm({...form, name: e.target.value})}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 outline-none" required />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">SKU *</label>
              <input value={form.sku} onChange={e => setForm({...form, sku: e.target.value})}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 outline-none" required />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Category</label>
              <select value={form.category} onChange={e => setForm({...form, category: e.target.value})}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 outline-none">
                <option>General</option>
                <option>Raw Material</option>
                <option>Finished Good</option>
                <option>Consumable</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Cost Price</label>
              <input type="number" step="0.01" value={form.costPrice} onChange={e => setForm({...form, costPrice: parseFloat(e.target.value)})}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 outline-none" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Sale Price</label>
              <input type="number" step="0.01" value={form.salePrice} onChange={e => setForm({...form, salePrice: parseFloat(e.target.value)})}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 outline-none" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Unit</label>
              <select value={form.unit} onChange={e => setForm({...form, unit: e.target.value})}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 outline-none">
                <option value="PCS">PCS</option>
                <option value="KG">KG</option>
                <option value="LTR">LTR</option>
                <option value="MTR">MTR</option>
                <option value="PACK">PACK</option>
                <option value="BTL">BTL</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Procurement Strategy</label>
              <select value={form.procurementStrategy} onChange={e => setForm({...form, procurementStrategy: e.target.value})}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 outline-none">
                <option value="MTS">Make to Stock (MTS)</option>
                <option value="MTO">Make to Order (MTO)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Procurement Type</label>
              <select value={form.procurementType} onChange={e => setForm({...form, procurementType: e.target.value})}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 outline-none">
                <option value="PURCHASE">Purchase</option>
                <option value="MANUFACTURE">Manufacture</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Vendor</label>
              <select value={form.vendorId} onChange={e => setForm({...form, vendorId: e.target.value})}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 outline-none">
                <option value="">None</option>
                {vendors.map((v: any) => <option key={v.id} value={v.id}>{v.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Initial Stock</label>
              <input type="number" value={form.onHandQty} onChange={e => setForm({...form, onHandQty: parseFloat(e.target.value)})}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 outline-none" />
            </div>
            <div className="md:col-span-3 flex gap-2 justify-end">
              <button type="button" onClick={() => setShowForm(false)}
                className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">Cancel</button>
              <button type="submit"
                className="px-6 py-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-lg text-sm font-semibold hover:from-blue-600 hover:to-indigo-700 transition-all">
                Create Product
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Search */}
      <div className="flex gap-3">
        <div className="relative flex-1 max-w-md">
          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 outline-none"
          />
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-xl border border-slate-200/60 overflow-hidden">
        <table className="data-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>SKU</th>
              <th>Category</th>
              <th>Strategy</th>
              <th>Type</th>
              <th>Cost</th>
              <th>Sale Price</th>
              <th>Stock</th>
              <th>BoM</th>
              <th className="w-12 text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p: any) => (
              <tr key={p.id}>
                <td className="font-medium text-slate-800">{p.name}</td>
                <td><code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">{p.sku}</code></td>
                <td>{p.category}</td>
                <td><span className={`badge ${p.procurementStrategy === 'MTO' ? 'bg-violet-100 text-violet-700 border-violet-200' : 'bg-blue-100 text-blue-700 border-blue-200'}`}>{p.procurementStrategy}</span></td>
                <td><span className={`badge ${p.procurementType === 'MANUFACTURE' ? 'bg-cyan-100 text-cyan-700 border-cyan-200' : 'bg-amber-100 text-amber-700 border-amber-200'}`}>{p.procurementType}</span></td>
                <td>{formatCurrency(p.costPrice)}</td>
                <td>{formatCurrency(p.salePrice)}</td>
                <td>
                  <span className={`font-semibold ${Number(p.onHandQty) - Number(p.reservedQty) <= 0 ? 'text-red-600' : Number(p.onHandQty) - Number(p.reservedQty) < 5 ? 'text-amber-600' : 'text-emerald-600'}`}>
                    {Number(p.onHandQty)} / {Number(p.reservedQty)} res
                  </span>
                </td>
                <td>
                  {p.bom ? (
                    <Link href={`/products/${p.id}/bom`} className="text-xs text-blue-600 hover:underline font-medium">
                      View BoM ({p.bom.components?.length || 0})
                    </Link>
                  ) : p.procurementType === 'MANUFACTURE' ? (
                    <Link href={`/products/${p.id}/bom`} className="text-xs text-amber-600 hover:underline">
                      + Add BoM
                    </Link>
                  ) : (
                    <span className="text-xs text-slate-400">—</span>
                  )}
                </td>
                <td className="text-center">
                  <button
                    onClick={() => handleDelete(p.id)}
                    className="p-1 text-slate-400 hover:text-red-600 transition-colors"
                    title="Delete Product"
                  >
                    <svg className="w-4 h-4 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </td>
              </tr>
            ))}
            {products.length === 0 && !loading && (
              <tr>
                <td colSpan={10} className="text-center py-8 text-slate-400">No products found</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
