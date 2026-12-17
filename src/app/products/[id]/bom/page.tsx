'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { toast } from 'sonner'

export default function BomEditorPage() {
  const params = useParams()
  const productId = params.id as string
  const [product, setProduct] = useState<any>(null)
  const [bom, setBom] = useState<any>(null)
  const [products, setProducts] = useState<any[]>([])
  const [components, setComponents] = useState<Array<{ productId: string; quantity: number }>>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    Promise.all([
      fetch(`/api/products/${productId}`).then(r => r.json()),
      fetch(`/api/products/${productId}/bom`).then(r => r.json()),
      fetch('/api/products').then(r => r.json()),
    ]).then(([prod, bomData, allProducts]) => {
      setProduct(prod)
      setBom(bomData)
      setProducts(allProducts.filter((p: any) => p.id !== productId))
      if (bomData?.components) {
        setComponents(bomData.components.map((c: any) => ({
          productId: c.productId,
          quantity: Number(c.quantity),
        })))
      }
    }).finally(() => setLoading(false))
  }, [productId])

  const addComponent = () => {
    setComponents([...components, { productId: '', quantity: 1 }])
  }

  const removeComponent = (index: number) => {
    setComponents(components.filter((_, i) => i !== index))
  }

  const updateComponent = (index: number, field: string, value: any) => {
    const updated = [...components]
    updated[index] = { ...updated[index], [field]: value }
    setComponents(updated)
  }

  const handleSave = async () => {
    if (components.length === 0) {
      toast.error('Add at least one component')
      return
    }
    if (components.some(c => !c.productId)) {
      toast.error('Select a product for all components')
      return
    }

    setSaving(true)
    try {
      const res = await fetch(`/api/products/${productId}/bom`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ components }),
      })
      if (!res.ok) throw new Error('Failed to save BoM')
      toast.success('Bill of Materials saved!')
      const newBom = await res.json()
      setBom(newBom)
    } catch (err) {
      toast.error('Failed to save BoM')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <div className="animate-fade-in"><div className="h-8 w-48 shimmer rounded-lg mb-4" /><div className="h-64 shimmer rounded-xl" /></div>
  }

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl">
      {/* Header */}
      <div>
        <Link href="/products" className="text-sm text-blue-600 hover:text-blue-700 font-medium mb-2 inline-block">← Back to Products</Link>
        <h1 className="text-2xl font-bold text-slate-900">Bill of Materials</h1>
        <p className="text-sm text-slate-500 mt-1">
          <span className="font-semibold text-slate-700">{product?.name}</span> — {product?.sku}
        </p>
      </div>

      {/* BoM Editor */}
      <div className="bg-white rounded-xl border border-slate-200/60 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-slate-800">Components</h3>
          <button onClick={addComponent}
            className="px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg text-sm font-medium hover:bg-blue-100 transition-colors">
            + Add Component
          </button>
        </div>

        {components.length === 0 ? (
          <div className="text-center py-12 text-slate-400">
            <p className="text-lg mb-2">No components yet</p>
            <p className="text-sm">Add raw materials needed to manufacture this product</p>
          </div>
        ) : (
          <div className="space-y-3">
            {components.map((comp, i) => (
              <div key={i} className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                <span className="text-xs font-bold text-slate-400 w-6">{i + 1}.</span>
                <select
                  value={comp.productId}
                  onChange={e => updateComponent(i, 'productId', e.target.value)}
                  className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 outline-none bg-white"
                >
                  <option value="">Select component...</option>
                  {products.map((p: any) => (
                    <option key={p.id} value={p.id}>{p.name} ({p.sku}) — {Number(p.onHandQty)} in stock</option>
                  ))}
                </select>
                <div className="flex items-center gap-2">
                  <label className="text-xs text-slate-500">Qty:</label>
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={comp.quantity}
                    onChange={e => updateComponent(i, 'quantity', parseFloat(e.target.value) || 0)}
                    className="w-20 px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 outline-none"
                  />
                </div>
                <button onClick={() => removeComponent(i)}
                  className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="flex justify-end mt-6">
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-6 py-2.5 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl text-sm font-semibold hover:from-blue-600 hover:to-indigo-700 transition-all shadow-lg shadow-blue-500/20 disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Bill of Materials'}
          </button>
        </div>
      </div>
    </div>
  )
}
