'use client'

import { useCallback, useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { toast } from 'sonner'
import { getStatusColor } from '@/lib/utils'

export default function ManufacturingDetailPage() {
  const params = useParams()
  const [order, setOrder] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  const fetchOrder = useCallback(() => {
    fetch(`/api/manufacturing/${params.id}`)
      .then(r => r.json()).then(setOrder).finally(() => setLoading(false))
  }, [params.id])

  useEffect(() => { fetchOrder() }, [fetchOrder])

  const handleComplete = async () => {
    const res = await fetch(`/api/manufacturing/${params.id}/complete`, { method: 'POST' })
    const data = await res.json()
    if (res.ok) { toast.success(data.message); fetchOrder() } else { toast.error(data.error) }
  }

  if (loading) return <div className="space-y-4 animate-fade-in"><div className="h-8 w-48 shimmer rounded-lg" /><div className="h-64 shimmer rounded-xl" /></div>
  if (!order) return <div className="text-center py-20 text-slate-400">Order not found</div>

  const moQty = Number(order.quantity)

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl">
      <div>
        <Link href="/manufacturing" className="text-sm text-blue-600 hover:text-blue-700 font-medium mb-2 inline-block">← Back to Manufacturing</Link>
        <div className="flex items-center gap-4">
          <h1 className="text-2xl font-bold text-slate-900">{order.orderNo}</h1>
          <span className={`badge text-sm ${getStatusColor(order.status)}`}>{order.status}</span>
        </div>
        <p className="text-sm text-slate-500 mt-1">
          Product: <span className="font-medium text-slate-700">{order.product?.name}</span> · Quantity: <span className="font-bold">{moQty}</span>
        </p>
      </div>

      {(order.status === 'CONFIRMED' || order.status === 'IN_PROGRESS') && (
        <button onClick={handleComplete}
          className="px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-green-600 text-white rounded-xl text-sm font-semibold shadow-lg shadow-emerald-500/20">
          ✅ Complete Manufacturing Order
        </button>
      )}

      {/* BoM Components */}
      <div className="bg-white rounded-xl border border-slate-200/60 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100">
          <h3 className="font-semibold text-slate-800">Required Components (BoM × {moQty})</h3>
        </div>
        <table className="data-table">
          <thead><tr><th>Component</th><th>SKU</th><th>Per Unit</th><th>Total Required</th><th>In Stock</th><th>Status</th></tr></thead>
          <tbody>
            {order.bom?.components?.map((c: any) => {
              const required = Number(c.quantity) * moQty
              const available = Number(c.product.onHandQty)
              const sufficient = available >= required
              return (
                <tr key={c.id}>
                  <td className="font-medium">{c.product.name}</td>
                  <td><code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">{c.product.sku}</code></td>
                  <td>{Number(c.quantity)} {c.product.unit}</td>
                  <td className="font-semibold">{required} {c.product.unit}</td>
                  <td className={`font-semibold ${sufficient ? 'text-emerald-600' : 'text-red-600'}`}>{available}</td>
                  <td>
                    <span className={`badge ${sufficient ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : 'bg-red-100 text-red-700 border-red-200'}`}>
                      {sufficient ? '✓ Sufficient' : `✗ Short by ${required - available}`}
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Work Orders */}
      {order.workOrders?.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200/60 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100">
            <h3 className="font-semibold text-slate-800">Work Orders</h3>
          </div>
          <div className="p-4 space-y-3">
            {order.workOrders.map((wo: any, i: number) => (
              <div key={wo.id} className="flex items-center gap-4 p-3 bg-slate-50 rounded-lg">
                <span className="text-xs font-bold text-slate-400 w-6">{i + 1}</span>
                <div className="flex-1">
                  <p className="text-sm font-medium text-slate-800">{wo.name}</p>
                </div>
                <span className={`badge ${getStatusColor(wo.status)}`}>{wo.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
