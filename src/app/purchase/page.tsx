'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { toast } from 'sonner'
import { formatCurrency, formatDate, getStatusColor } from '@/lib/utils'

export default function PurchasePage() {
  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [vendors, setVendors] = useState<any[]>([])
  const [products, setProducts] = useState<any[]>([])
  const [form, setForm] = useState({ vendorId: '', lines: [{ productId: '', quantity: 1, unitPrice: 0 }] })

  const [showVendorForm, setShowVendorForm] = useState(false)
  const [newVendor, setNewVendor] = useState({ name: '', email: '', phone: '', address: '' })

  const handleCreateVendor = async () => {
    if (!newVendor.name.trim()) {
      toast.error('Vendor name is required')
      return
    }
    try {
      const res = await fetch('/api/vendors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newVendor),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || 'Failed to add vendor')
        return
      }
      toast.success(`Vendor "${data.name}" added successfully!`)
      
      const vendorsRes = await fetch('/api/vendors')
      const updatedVendors = await vendorsRes.json()
      setVendors(updatedVendors)
      
      setForm(prev => ({ ...prev, vendorId: data.id }))
      setNewVendor({ name: '', email: '', phone: '', address: '' })
      setShowVendorForm(false)
    } catch (err) {
      toast.error('Failed to add vendor')
    }
  }

  const fetchOrders = () => {
    fetch('/api/purchase').then(r => r.json()).then(setOrders).finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchOrders()
    fetch('/api/vendors').then(r => r.json()).then(setVendors)
    fetch('/api/products').then(r => r.json()).then(setProducts)
  }, [])

  const addLine = () => setForm({ ...form, lines: [...form.lines, { productId: '', quantity: 1, unitPrice: 0 }] })
  const removeLine = (i: number) => setForm({ ...form, lines: form.lines.filter((_, idx) => idx !== i) })
  const updateLine = (i: number, field: string, value: any) => {
    const lines = [...form.lines]
    lines[i] = { ...lines[i], [field]: value }
    if (field === 'productId') {
      const p = products.find(p => p.id === value)
      if (p) lines[i].unitPrice = Number(p.costPrice)
    }
    setForm({ ...form, lines })
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    const res = await fetch('/api/purchase', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
    if (!res.ok) { toast.error('Failed to create'); return }
    toast.success('Purchase Order created!')
    setShowForm(false)
    setShowVendorForm(false)
    setNewVendor({ name: '', email: '', phone: '', address: '' })
    setForm({ vendorId: '', lines: [{ productId: '', quantity: 1, unitPrice: 0 }] })
    fetchOrders()
  }

  const handleConfirm = async (id: string) => {
    const res = await fetch(`/api/purchase/${id}/confirm`, { method: 'POST' })
    if (res.ok) { toast.success('PO Confirmed'); fetchOrders() } else { toast.error('Failed') }
  }

  const handleReceive = async (id: string) => {
    const res = await fetch(`/api/purchase/${id}/receive`, { method: 'POST' })
    const data = await res.json()
    if (res.ok) { toast.success(data.message); fetchOrders() } else { toast.error(data.error) }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Purchase Orders</h1>
          <p className="text-sm text-slate-500 mt-1">Manage vendor purchases and stock replenishment</p>
        </div>
        <button onClick={() => setShowForm(!showForm)}
          className="px-4 py-2.5 bg-gradient-to-r from-orange-500 to-amber-600 text-white rounded-xl text-sm font-semibold hover:from-orange-600 hover:to-amber-700 transition-all shadow-lg shadow-orange-500/20">
          + New Purchase Order
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl border border-slate-200/60 p-6 animate-fade-in">
          <h3 className="font-semibold text-slate-800 mb-4">Create Purchase Order</h3>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="max-w-sm">
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-medium text-slate-600">Vendor *</label>
                <button type="button" onClick={() => setShowVendorForm(!showVendorForm)}
                  className="text-xs text-blue-600 hover:text-blue-700 font-medium">
                  {showVendorForm ? '✕ Cancel' : '+ New Vendor'}
                </button>
              </div>
              {!showVendorForm ? (
                <select value={form.vendorId} onChange={e => setForm({...form, vendorId: e.target.value})}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none bg-white text-slate-900" required={!showVendorForm}>
                  <option value="">Select vendor...</option>
                  {vendors.map((v: any) => <option key={v.id} value={v.id}>{v.name}</option>)}
                </select>
              ) : (
                <div className="space-y-2 p-3 bg-slate-50 border border-slate-200 rounded-lg">
                  <input type="text" placeholder="Vendor Name *" value={newVendor.name}
                    onChange={e => setNewVendor({...newVendor, name: e.target.value})}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-md text-xs outline-none bg-white text-slate-900" />
                  <input type="email" placeholder="Email" value={newVendor.email}
                    onChange={e => setNewVendor({...newVendor, email: e.target.value})}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-md text-xs outline-none bg-white text-slate-900" />
                  <input type="text" placeholder="Phone" value={newVendor.phone}
                    onChange={e => setNewVendor({...newVendor, phone: e.target.value})}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-md text-xs outline-none bg-white text-slate-900" />
                  <input type="text" placeholder="Address" value={newVendor.address}
                    onChange={e => setNewVendor({...newVendor, address: e.target.value})}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-md text-xs outline-none bg-white text-slate-900" />
                  <button type="button" onClick={handleCreateVendor}
                    className="w-full py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-md text-xs font-semibold">
                    Add Vendor
                  </button>
                </div>
              )}
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-medium text-slate-600">Order Lines</label>
                <button type="button" onClick={addLine} className="text-xs text-blue-600 font-medium">+ Add Line</button>
              </div>
              {form.lines.map((line, i) => (
                <div key={i} className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg mb-2">
                  <select value={line.productId} onChange={e => updateLine(i, 'productId', e.target.value)}
                    className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white outline-none" required>
                    <option value="">Select product...</option>
                    {products.map((p: any) => <option key={p.id} value={p.id}>{p.name} — {formatCurrency(p.costPrice)}</option>)}
                  </select>
                  <input type="number" min="1" value={line.quantity} onChange={e => updateLine(i, 'quantity', parseInt(e.target.value))}
                    className="w-20 px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none" />
                  <input type="number" step="0.01" value={line.unitPrice} onChange={e => updateLine(i, 'unitPrice', parseFloat(e.target.value))}
                    className="w-28 px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none" />
                  <span className="text-sm font-medium w-28 text-right">{formatCurrency(line.quantity * line.unitPrice)}</span>
                  {form.lines.length > 1 && <button type="button" onClick={() => removeLine(i)} className="text-red-400 hover:text-red-600">✕</button>}
                </div>
              ))}
            </div>
            <div className="flex gap-2 justify-end">
              <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg">Cancel</button>
              <button type="submit" className="px-6 py-2 bg-gradient-to-r from-orange-500 to-amber-600 text-white rounded-lg text-sm font-semibold">Create</button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-xl border border-slate-200/60 overflow-hidden">
        <table className="data-table">
          <thead><tr><th>Order #</th><th>Vendor</th><th>Status</th><th>Items</th><th>Total</th><th>Source</th><th>Date</th><th>Actions</th></tr></thead>
          <tbody>
            {orders.map((o: any) => (
              <tr key={o.id}>
                <td><span className="font-semibold text-blue-600">{o.orderNo}</span></td>
                <td>{o.vendor?.name}</td>
                <td><span className={`badge ${getStatusColor(o.status)}`}>{o.status}</span></td>
                <td>{o.lines?.length} items</td>
                <td className="font-medium">{formatCurrency(o.totalAmount)}</td>
                <td>{o.sourceRef ? <span className="text-xs text-violet-600">Auto (SO)</span> : <span className="text-xs text-slate-400">Manual</span>}</td>
                <td className="text-xs text-slate-500">{formatDate(o.createdAt)}</td>
                <td className="flex gap-2">
                  {o.status === 'DRAFT' && (
                    <button onClick={() => handleConfirm(o.id)} className="text-xs text-blue-600 hover:text-blue-700 font-medium">Confirm</button>
                  )}
                  {o.status === 'CONFIRMED' && (
                    <button onClick={() => handleReceive(o.id)} className="text-xs text-emerald-600 hover:text-emerald-700 font-medium">Receive</button>
                  )}
                </td>
              </tr>
            ))}
            {orders.length === 0 && <tr><td colSpan={8} className="text-center py-8 text-slate-400">No purchase orders</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  )
}
