'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { toast } from 'sonner'
import { formatDate, getStatusColor } from '@/lib/utils'

export default function ManufacturingPage() {
  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [products, setProducts] = useState<any[]>([])
  const [form, setForm] = useState({ productId: '', quantity: 1 })

  const fetchOrders = () => {
    fetch('/api/manufacturing').then(r => r.json()).then(setOrders).finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchOrders()
    fetch('/api/products').then(r => r.json()).then(setProducts)
  }, [])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    const res = await fetch('/api/manufacturing', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
    if (!res.ok) { const d = await res.json(); toast.error(d.error); return }
    toast.success('Manufacturing Order created!')
    setShowForm(false)
    fetchOrders()
  }

  const handleConfirm = async (id: string) => {
    const res = await fetch(`/api/manufacturing/${id}/confirm`, { method: 'POST' })
    if (res.ok) { toast.success('MO Confirmed'); fetchOrders() } else { toast.error('Failed') }
  }

  const handleComplete = async (id: string) => {
    const res = await fetch(`/api/manufacturing/${id}/complete`, { method: 'POST' })
    const data = await res.json()
    if (res.ok) { toast.success(data.message); fetchOrders() } else { toast.error(data.error) }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Manufacturing Orders</h1>
          <p className="text-sm text-slate-500 mt-1">Manage production orders and track work progress</p>
        </div>
        <button onClick={() => setShowForm(!showForm)}
          className="px-4 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-xl text-sm font-semibold hover:from-cyan-600 hover:to-blue-700 transition-all shadow-lg shadow-cyan-500/20">
          + New MO
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl border border-slate-200/60 p-6 animate-fade-in">
          <h3 className="font-semibold text-slate-800 mb-4">Create Manufacturing Order</h3>
          <form onSubmit={handleCreate} className="flex gap-4 items-end">
            <div className="flex-1 max-w-sm">
              <label className="block text-xs font-medium text-slate-600 mb-1">Product to Manufacture *</label>
              <select value={form.productId} onChange={e => setForm({...form, productId: e.target.value})}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none" required>
                <option value="">Select product...</option>
                {products.map((p: any) => <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>)}
              </select>
            </div>
            <div className="w-32">
              <label className="block text-xs font-medium text-slate-600 mb-1">Quantity *</label>
              <input type="number" min="1" value={form.quantity} onChange={e => setForm({...form, quantity: parseInt(e.target.value)})}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none" />
            </div>
            <button type="submit" className="px-6 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-lg text-sm font-semibold">Create</button>
            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg">Cancel</button>
          </form>
        </div>
      )}

      <div className="bg-white rounded-xl border border-slate-200/60 overflow-hidden">
        <table className="data-table">
          <thead>
            <tr><th>Order #</th><th>Product</th><th>Quantity</th><th>Status</th><th>Work Orders</th><th>Source</th><th>Date</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {orders.map((o: any) => (
              <tr key={o.id}>
                <td>
                  <Link href={`/manufacturing/${o.id}`} className="font-semibold text-blue-600 hover:underline">{o.orderNo}</Link>
                </td>
                <td className="font-medium">{o.product?.name}</td>
                <td className="font-semibold">{Number(o.quantity)} {o.product?.unit}</td>
                <td><span className={`badge ${getStatusColor(o.status)}`}>{o.status}</span></td>
                <td>
                  <div className="flex gap-1">
                    {o.workOrders?.map((wo: any) => (
                      <span key={wo.id} className={`badge text-[10px] ${getStatusColor(wo.status)}`} title={wo.name}>
                        {wo.name.substring(0, 3)}
                      </span>
                    ))}
                  </div>
                </td>
                <td>{o.sourceRef ? <span className="text-xs text-violet-600 font-medium">Auto (SO)</span> : <span className="text-xs text-slate-400">Manual</span>}</td>
                <td className="text-xs text-slate-500">{formatDate(o.createdAt)}</td>
                <td className="flex gap-2">
                  {o.status === 'DRAFT' && (
                    <button onClick={() => handleConfirm(o.id)} className="text-xs text-blue-600 hover:text-blue-700 font-medium">Confirm</button>
                  )}
                  {(o.status === 'CONFIRMED' || o.status === 'IN_PROGRESS') && (
                    <button onClick={() => handleComplete(o.id)} className="text-xs text-emerald-600 hover:text-emerald-700 font-medium">Complete</button>
                  )}
                  <Link href={`/manufacturing/${o.id}`} className="text-xs text-slate-500 hover:text-slate-700">Details</Link>
                </td>
              </tr>
            ))}
            {orders.length === 0 && <tr><td colSpan={8} className="text-center py-8 text-slate-400">No manufacturing orders</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  )
}
