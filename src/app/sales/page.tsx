'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { toast } from 'sonner'
import { formatCurrency, formatDate, getStatusColor } from '@/lib/utils'

export default function SalesPage() {
  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [customers, setCustomers] = useState<any[]>([])
  const [products, setProducts] = useState<any[]>([])
  const [form, setForm] = useState({ customerId: '', lines: [{ productId: '', quantity: 1, unitPrice: 0 }] })
  
  const [showCustomerForm, setShowCustomerForm] = useState(false)
  const [newCustomer, setNewCustomer] = useState({ name: '', email: '', phone: '', address: '' })

  const handleCreateCustomer = async () => {
    if (!newCustomer.name.trim()) {
      toast.error('Customer name is required')
      return
    }
    try {
      const res = await fetch('/api/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCustomer),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || 'Failed to add customer')
        return
      }
      toast.success(`Customer "${data.name}" added successfully!`)
      
      const customersRes = await fetch('/api/customers')
      const updatedCustomers = await customersRes.json()
      setCustomers(updatedCustomers)
      
      setForm(prev => ({ ...prev, customerId: data.id }))
      setNewCustomer({ name: '', email: '', phone: '', address: '' })
      setShowCustomerForm(false)
    } catch (err) {
      toast.error('Failed to add customer')
    }
  }

  const fetchOrders = () => {
    fetch('/api/sales')
      .then(r => r.json())
      .then(setOrders)
      .catch(console.error)
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchOrders()
    fetch('/api/customers').then(r => r.json()).then(setCustomers)
    fetch('/api/products').then(r => r.json()).then(setProducts)
  }, [])

  const addLine = () => {
    setForm({ ...form, lines: [...form.lines, { productId: '', quantity: 1, unitPrice: 0 }] })
  }

  const removeLine = (index: number) => {
    setForm({ ...form, lines: form.lines.filter((_, i) => i !== index) })
  }

  const updateLine = (index: number, field: string, value: any) => {
    const lines = [...form.lines]
    lines[index] = { ...lines[index], [field]: value }
    // Auto-set price when product is selected
    if (field === 'productId') {
      const product = products.find(p => p.id === value)
      if (product) lines[index].unitPrice = Number(product.salePrice)
    }
    setForm({ ...form, lines })
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const res = await fetch('/api/sales', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (!res.ok) { toast.error('Failed to create order'); return }
      toast.success('Sales Order created!')
      setShowForm(false)
      setShowCustomerForm(false)
      setNewCustomer({ name: '', email: '', phone: '', address: '' })
      setForm({ customerId: '', lines: [{ productId: '', quantity: 1, unitPrice: 0 }] })
      fetchOrders()
    } catch (err) {
      toast.error('Failed to create order')
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Sales Orders</h1>
          <p className="text-sm text-slate-500 mt-1">Create and manage customer orders</p>
        </div>
        <button onClick={() => setShowForm(!showForm)}
          className="px-4 py-2.5 bg-gradient-to-r from-emerald-500 to-green-600 text-white rounded-xl text-sm font-semibold hover:from-emerald-600 hover:to-green-700 transition-all shadow-lg shadow-emerald-500/20">
          + New Sales Order
        </button>
      </div>

      {/* Create Form */}
      {showForm && (
        <div className="bg-white rounded-xl border border-slate-200/60 p-6 animate-fade-in">
          <h3 className="font-semibold text-slate-800 mb-4">Create Sales Order</h3>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="max-w-sm">
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-medium text-slate-600">Customer *</label>
                <button type="button" onClick={() => setShowCustomerForm(!showCustomerForm)}
                  className="text-xs text-blue-600 hover:text-blue-700 font-medium">
                  {showCustomerForm ? '✕ Cancel' : '+ New Customer'}
                </button>
              </div>
              {!showCustomerForm ? (
                <select value={form.customerId} onChange={e => setForm({...form, customerId: e.target.value})}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 outline-none bg-white text-slate-900" required={!showCustomerForm}>
                  <option value="">Select customer...</option>
                  {customers.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              ) : (
                <div className="space-y-2 p-3 bg-slate-50 border border-slate-200 rounded-lg">
                  <input type="text" placeholder="Customer Name *" value={newCustomer.name}
                    onChange={e => setNewCustomer({...newCustomer, name: e.target.value})}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-md text-xs outline-none bg-white text-slate-900" />
                  <input type="email" placeholder="Email" value={newCustomer.email}
                    onChange={e => setNewCustomer({...newCustomer, email: e.target.value})}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-md text-xs outline-none bg-white text-slate-900" />
                  <input type="text" placeholder="Phone" value={newCustomer.phone}
                    onChange={e => setNewCustomer({...newCustomer, phone: e.target.value})}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-md text-xs outline-none bg-white text-slate-900" />
                  <input type="text" placeholder="Address" value={newCustomer.address}
                    onChange={e => setNewCustomer({...newCustomer, address: e.target.value})}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-md text-xs outline-none bg-white text-slate-900" />
                  <button type="button" onClick={handleCreateCustomer}
                    className="w-full py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-md text-xs font-semibold">
                    Add Customer
                  </button>
                </div>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-medium text-slate-600">Order Lines</label>
                <button type="button" onClick={addLine}
                  className="text-xs text-blue-600 hover:text-blue-700 font-medium">+ Add Line</button>
              </div>
              <div className="space-y-2">
                {form.lines.map((line, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                    <select value={line.productId} onChange={e => updateLine(i, 'productId', e.target.value)}
                      className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white outline-none" required>
                      <option value="">Select product...</option>
                      {products.map((p: any) => (
                        <option key={p.id} value={p.id}>
                          {p.name} — {formatCurrency(p.salePrice)} (Stock: {Number(p.onHandQty)})
                        </option>
                      ))}
                    </select>
                    <input type="number" min="1" value={line.quantity}
                      onChange={e => updateLine(i, 'quantity', parseInt(e.target.value))}
                      className="w-20 px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none" placeholder="Qty" />
                    <input type="number" step="0.01" value={line.unitPrice}
                      onChange={e => updateLine(i, 'unitPrice', parseFloat(e.target.value))}
                      className="w-28 px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none" placeholder="Price" />
                    <span className="text-sm font-medium text-slate-600 w-28 text-right">
                      {formatCurrency(line.quantity * line.unitPrice)}
                    </span>
                    {form.lines.length > 1 && (
                      <button type="button" onClick={() => removeLine(i)}
                        className="p-1.5 text-red-400 hover:text-red-600 rounded-lg">✕</button>
                    )}
                  </div>
                ))}
              </div>
              <div className="text-right mt-2">
                <span className="text-sm font-bold text-slate-800">
                  Total: {formatCurrency(form.lines.reduce((sum, l) => sum + l.quantity * l.unitPrice, 0))}
                </span>
              </div>
            </div>

            <div className="flex gap-2 justify-end">
              <button type="button" onClick={() => setShowForm(false)}
                className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg">Cancel</button>
              <button type="submit"
                className="px-6 py-2 bg-gradient-to-r from-emerald-500 to-green-600 text-white rounded-lg text-sm font-semibold">
                Create Order
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Orders Table */}
      <div className="bg-white rounded-xl border border-slate-200/60 overflow-hidden">
        <table className="data-table">
          <thead>
            <tr>
              <th>Order #</th>
              <th>Customer</th>
              <th>Status</th>
              <th>Items</th>
              <th>Total</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o: any) => (
              <tr key={o.id}>
                <td><Link href={`/sales/${o.id}`} className="font-semibold text-blue-600 hover:underline">{o.orderNo}</Link></td>
                <td>{o.customer?.name}</td>
                <td><span className={`badge ${getStatusColor(o.status)}`}>{o.status}</span></td>
                <td>{o.lines?.length || 0} items</td>
                <td className="font-medium">{formatCurrency(o.totalAmount)}</td>
                <td className="text-xs text-slate-500">{formatDate(o.createdAt)}</td>
                <td>
                  <Link href={`/sales/${o.id}`}
                    className="text-xs text-blue-600 hover:text-blue-700 font-medium">View →</Link>
                </td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr><td colSpan={7} className="text-center py-8 text-slate-400">No sales orders yet</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
