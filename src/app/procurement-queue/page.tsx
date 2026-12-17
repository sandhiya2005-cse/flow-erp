'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { getStatusColor } from '@/lib/utils'

export default function ProcurementQueuePage() {
  const [queue, setQueue] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/procurement-queue')
      .then(r => r.json())
      .then(setQueue)
      .finally(() => setLoading(false))
  }, [])

  const criticalCount = queue.filter(q => q.severity === 'CRITICAL').length
  const warningCount = queue.filter(q => q.severity === 'WARNING').length

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="h-8 w-64 shimmer rounded-lg" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1,2,3].map(i => <div key={i} className="h-48 shimmer rounded-xl" />)}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Procurement Queue</h1>
        <p className="text-sm text-slate-500 mt-1">Real-time stock shortage analysis and procurement status</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-red-500 to-rose-600 rounded-xl p-5 text-white shadow-lg shadow-red-500/20">
          <p className="text-red-100 text-sm font-medium">Critical Shortages</p>
          <p className="text-4xl font-bold mt-1">{criticalCount}</p>
          <p className="text-red-200 text-xs mt-2">Immediate action required</p>
        </div>
        <div className="bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl p-5 text-white shadow-lg shadow-amber-500/20">
          <p className="text-amber-100 text-sm font-medium">Warnings</p>
          <p className="text-4xl font-bold mt-1">{warningCount}</p>
          <p className="text-amber-200 text-xs mt-2">Low stock, plan ahead</p>
        </div>
        <div className="bg-gradient-to-br from-emerald-500 to-green-600 rounded-xl p-5 text-white shadow-lg shadow-emerald-500/20">
          <p className="text-emerald-100 text-sm font-medium">Total Items</p>
          <p className="text-4xl font-bold mt-1">{queue.length}</p>
          <p className="text-emerald-200 text-xs mt-2">Products in procurement pipeline</p>
        </div>
      </div>

      {/* Queue Items */}
      {queue.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200/60 p-12 text-center">
          <div className="text-5xl mb-4">✅</div>
          <h3 className="text-lg font-semibold text-slate-800 mb-2">All Clear!</h3>
          <p className="text-sm text-slate-500">No procurement actions needed. All stock levels are healthy.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {queue.map((item: any) => (
            <div key={item.productId} className={`bg-white rounded-xl border overflow-hidden card-hover ${
              item.severity === 'CRITICAL' ? 'border-red-200' : item.severity === 'WARNING' ? 'border-amber-200' : 'border-slate-200/60'
            }`}>
              <div className={`px-5 py-3 flex items-center justify-between ${
                item.severity === 'CRITICAL' ? 'bg-red-50' : item.severity === 'WARNING' ? 'bg-amber-50' : 'bg-emerald-50'
              }`}>
                <div className="flex items-center gap-2">
                  <span className={`badge ${getStatusColor(item.severity)}`}>{item.severity}</span>
                  <span className="font-semibold text-slate-800">{item.productName}</span>
                </div>
                <span className={`badge ${item.procurementType === 'MANUFACTURE' ? 'bg-cyan-100 text-cyan-700 border-cyan-200' : 'bg-amber-100 text-amber-700 border-amber-200'}`}>
                  {item.procurementType}
                </span>
              </div>
              <div className="p-5">
                <div className="grid grid-cols-3 gap-4 mb-4">
                  <div>
                    <p className="text-xs text-slate-500 font-medium">On Hand</p>
                    <p className="text-lg font-bold text-slate-800">{item.onHand}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 font-medium">Reserved</p>
                    <p className="text-lg font-bold text-amber-600">{item.reserved}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 font-medium">Free</p>
                    <p className={`text-lg font-bold ${item.free <= 0 ? 'text-red-600' : item.free < 5 ? 'text-amber-600' : 'text-emerald-600'}`}>
                      {item.free}
                    </p>
                  </div>
                </div>

                {item.demand > 0 && (
                  <div className="flex items-center gap-2 mb-3 text-sm">
                    <span className="text-slate-500">Pending Demand:</span>
                    <span className="font-bold text-red-600">{item.demand}</span>
                  </div>
                )}

                {item.relatedMOs?.length > 0 && (
                  <div className="space-y-2 mt-3 pt-3 border-t border-slate-100">
                    <p className="text-xs font-medium text-slate-500">Active Manufacturing Orders</p>
                    {item.relatedMOs.map((mo: any) => (
                      <Link key={mo.id} href={`/manufacturing/${mo.id}`}
                        className="flex items-center justify-between p-2 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors text-sm">
                        <span className="font-medium text-blue-600">{mo.orderNo}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-slate-600">{mo.quantity} units</span>
                          <span className={`badge ${getStatusColor(mo.status)}`}>{mo.status}</span>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
