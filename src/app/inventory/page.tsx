'use client'

import { useEffect, useState } from 'react'

export default function InventoryPage() {
  const [inventory, setInventory] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/inventory').then(r => r.json()).then(setInventory).finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="animate-fade-in"><div className="h-8 w-48 shimmer rounded-lg mb-4" /><div className="h-64 shimmer rounded-xl" /></div>

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Inventory</h1>
        <p className="text-sm text-slate-500 mt-1">Stock levels across all products</p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200/60 overflow-hidden">
        <table className="data-table">
          <thead>
            <tr><th>Product</th><th>SKU</th><th>Category</th><th>Strategy</th><th>On Hand</th><th>Reserved</th><th>Free Qty</th></tr>
          </thead>
          <tbody>
            {inventory.map((item: any) => (
              <tr key={item.id}>
                <td className="font-medium text-slate-800">{item.name}</td>
                <td><code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">{item.sku}</code></td>
                <td>{item.category}</td>
                <td>
                  <span className={`badge ${item.procurementType === 'MANUFACTURE' ? 'bg-cyan-100 text-cyan-700 border-cyan-200' : 'bg-amber-100 text-amber-700 border-amber-200'}`}>
                    {item.procurementStrategy} / {item.procurementType}
                  </span>
                </td>
                <td className="font-semibold text-slate-800">{Number(item.onHandQty)}</td>
                <td className="font-semibold text-amber-600">{Number(item.reservedQty)}</td>
                <td>
                  <span className={`font-bold text-lg ${
                    item.freeQty <= 0 ? 'text-red-600' : item.freeQty < 5 ? 'text-amber-600' : 'text-emerald-600'
                  }`}>
                    {item.freeQty}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
