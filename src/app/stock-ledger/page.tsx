'use client'

import { useEffect, useState } from 'react'
import { formatDate, getMovementColor } from '@/lib/utils'

export default function StockLedgerPage() {
  const [entries, setEntries] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/stock-ledger?limit=200').then(r => r.json()).then(setEntries).finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="animate-fade-in"><div className="h-8 w-48 shimmer rounded-lg mb-4" /><div className="h-64 shimmer rounded-xl" /></div>

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Stock Ledger</h1>
        <p className="text-sm text-slate-500 mt-1">Complete audit trail of all inventory movements</p>
      </div>

      {entries.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200/60 p-12 text-center">
          <div className="text-5xl mb-4">📒</div>
          <h3 className="text-lg font-semibold text-slate-800 mb-2">No Entries Yet</h3>
          <p className="text-sm text-slate-500">Stock movements will appear here as you process orders.</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200/60 overflow-hidden">
          <table className="data-table">
            <thead>
              <tr><th>Time</th><th>Product</th><th>Movement</th><th>Qty</th><th>Reference</th><th>Description</th></tr>
            </thead>
            <tbody>
              {entries.map((e: any) => {
                const qty = Number(e.quantity)
                return (
                  <tr key={e.id}>
                    <td className="text-xs text-slate-500 whitespace-nowrap">{formatDate(e.timestamp)}</td>
                    <td className="font-medium">{e.product?.name}</td>
                    <td>
                      <span className={`badge ${
                        e.movementType === 'SALE' || e.movementType === 'MFG_CONSUME' ? 'bg-red-100 text-red-700 border-red-200' :
                        e.movementType === 'PURCHASE' || e.movementType === 'MFG_PRODUCE' ? 'bg-emerald-100 text-emerald-700 border-emerald-200' :
                        'bg-blue-100 text-blue-700 border-blue-200'
                      }`}>
                        {e.movementType}
                      </span>
                    </td>
                    <td>
                      <span className={`font-bold text-lg ${getMovementColor(e.movementType)}`}>
                        {qty > 0 ? `+${qty}` : qty}
                      </span>
                    </td>
                    <td>
                      <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">{e.reference}</code>
                    </td>
                    <td className="text-xs text-slate-500 max-w-xs truncate">{e.description}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
