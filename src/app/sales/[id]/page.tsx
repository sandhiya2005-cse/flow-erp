'use client'

import { useCallback, useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { toast } from 'sonner'
import { formatCurrency, formatDate, getStatusColor } from '@/lib/utils'

export default function SalesOrderDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [order, setOrder] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [confirming, setConfirming] = useState(false)
  const [delivering, setDelivering] = useState(false)
  const [shortages, setShortages] = useState<any[]>([])

  const fetchOrder = useCallback(() => {
    fetch(`/api/sales/${params.id}`)
      .then(r => r.json())
      .then(setOrder)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [params.id])

  useEffect(() => { fetchOrder() }, [fetchOrder])

  const handleConfirm = async () => {
    setConfirming(true)
    try {
      const res = await fetch(`/api/sales/${params.id}/confirm`, { method: 'POST' })
      const data = await res.json()
      if (!res.ok) { toast.error(data.error); return }
      
      toast.success(data.message)
      
      if (data.shortages?.length > 0) {
        setShortages(data.shortages)
        toast.warning(`${data.shortages.length} shortage(s) detected — Auto-created procurement orders`)
      }
      
      fetchOrder()
    } catch (err) {
      toast.error('Failed to confirm order')
    } finally {
      setConfirming(false)
    }
  }

  const handleDeliver = async () => {
    setDelivering(true)
    try {
      const res = await fetch(`/api/sales/${params.id}/deliver`, { method: 'POST' })
      const data = await res.json()
      if (!res.ok) { toast.error(data.error); return }
      toast.success(data.message)
      fetchOrder()
    } catch (err) {
      toast.error('Failed to deliver order')
    } finally {
      setDelivering(false)
    }
  }

  if (loading) {
    return <div className="space-y-4 animate-fade-in"><div className="h-8 w-48 shimmer rounded-lg" /><div className="h-64 shimmer rounded-xl" /></div>
  }

  if (!order) return <div className="text-center py-20 text-slate-400">Order not found</div>

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl">
      {/* Header */}
      <div>
        <Link href="/sales" className="text-sm text-blue-600 hover:text-blue-700 font-medium mb-2 inline-block">← Back to Sales Orders</Link>
        <div className="flex items-center gap-4">
          <h1 className="text-2xl font-bold text-slate-900">{order.orderNo}</h1>
          <span className={`badge text-sm ${getStatusColor(order.status)}`}>{order.status}</span>
        </div>
        <p className="text-sm text-slate-500 mt-1">
          Customer: <span className="font-medium text-slate-700">{order.customer?.name}</span> · Created {formatDate(order.createdAt)}
        </p>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3">
        {order.status === 'DRAFT' && (
          <button onClick={handleConfirm} disabled={confirming}
            className="px-5 py-2.5 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl text-sm font-semibold hover:from-blue-600 hover:to-indigo-700 transition-all shadow-lg shadow-blue-500/20 disabled:opacity-50 flex items-center gap-2">
            {confirming ? (
              <>
                <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
                Checking Stock...
              </>
            ) : (
              <>⚡ Confirm & Check Stock</>
            )}
          </button>
        )}
        {order.status === 'CONFIRMED' && (
          <button onClick={handleDeliver} disabled={delivering}
            className="px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-green-600 text-white rounded-xl text-sm font-semibold hover:from-emerald-600 hover:to-green-700 transition-all shadow-lg shadow-emerald-500/20 disabled:opacity-50 flex items-center gap-2">
            {delivering ? 'Processing...' : '🚚 Deliver Order'}
          </button>
        )}
      </div>

      {/* Shortage Alert */}
      {shortages.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 animate-fade-in">
          <h3 className="font-semibold text-amber-800 mb-3 flex items-center gap-2">
            <span>⚠️</span> Stock Shortages Detected — Procurement Orders Auto-Created
          </h3>
          <div className="space-y-2">
            {shortages.map((s: any, i: number) => (
              <div key={i} className="flex items-center gap-3 text-sm">
                <span className="badge bg-red-100 text-red-700 border-red-200">SHORTAGE</span>
                <span className="font-medium text-slate-800">{s.product.name}</span>
                <span className="text-slate-500">
                  Need {s.shortage + s.reserved} → Available {s.reserved} → Shortage: <span className="font-bold text-red-600">{s.shortage}</span>
                </span>
                <span className="badge bg-blue-100 text-blue-700 border-blue-200">
                  Auto-{s.product.procurementType === 'MANUFACTURE' ? 'MO' : 'PO'} Created
                </span>
              </div>
            ))}
          </div>
          <div className="mt-3 flex gap-2">
            <Link href="/manufacturing" className="text-xs font-medium text-blue-600 hover:underline">View Manufacturing Orders →</Link>
            <Link href="/procurement-queue" className="text-xs font-medium text-amber-600 hover:underline">View Procurement Queue →</Link>
          </div>
        </div>
      )}

      {/* Order Lines */}
      <div className="bg-white rounded-xl border border-slate-200/60 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100">
          <h3 className="font-semibold text-slate-800">Order Lines</h3>
        </div>
        <table className="data-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>SKU</th>
              <th>Stock Available</th>
              <th>Quantity</th>
              <th>Unit Price</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {order.lines?.map((line: any) => {
              const free = Number(line.product.onHandQty) - Number(line.product.reservedQty || 0)
              const shortage = Number(line.quantity) - free
              return (
                <tr key={line.id}>
                  <td className="font-medium">{line.product.name}</td>
                  <td><code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">{line.product.sku}</code></td>
                  <td>
                    <span className={`font-semibold ${free <= 0 ? 'text-red-600' : free < Number(line.quantity) ? 'text-amber-600' : 'text-emerald-600'}`}>
                      {free} {line.product.unit}
                    </span>
                    {order.status === 'DRAFT' && shortage > 0 && (
                      <span className="ml-2 text-xs text-red-500">(shortage: {shortage})</span>
                    )}
                  </td>
                  <td className="font-medium">{Number(line.quantity)}</td>
                  <td>{formatCurrency(line.unitPrice)}</td>
                  <td className="font-semibold">{formatCurrency(line.total)}</td>
                </tr>
              )
            })}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={5} className="text-right font-semibold text-slate-800">Grand Total</td>
              <td className="font-bold text-lg text-slate-900">{formatCurrency(order.totalAmount)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  )
}
