'use client'

import { useEffect, useState } from 'react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatCurrency } from '@/lib/utils'

const chartColors = ['#2563eb', '#059669', '#d97706', '#7c3aed', '#dc2626', '#0f766e']

interface AnalyticsData {
  summary: {
    totalRevenue: number
    openSalesValue: number
    stockValue: number
    openManufacturingQty: number
    products: number
    users: number
  }
  trend: Array<{ month: string; sales: number; purchases: number; manufacturing: number }>
  salesByStatus: Array<{ status: string; count: number; amount: number }>
  manufacturingByStatus: Array<{ status: string; count: number }>
  inventoryByCategory: Array<{ category: string; stockValue: number; items: number }>
  topProducts: Array<{ name: string; sku: string; quantity: number; revenue: number }>
  riskProducts: Array<{
    id: string
    name: string
    sku: string
    free: number
    onHand: number
    reserved: number
    vendor: string
    severity: string
  }>
  usersByRole: Array<{ role: string; count: number }>
}

function EmptyState({ label }: { label: string }) {
  return (
    <div className="flex h-full min-h-48 items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50 text-sm text-slate-400">
      {label}
    </div>
  )
}

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/analytics')
      .then((response) => response.json())
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="h-10 w-72 shimmer rounded-lg" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {[1, 2, 3].map((item) => <div key={item} className="h-28 shimmer rounded-lg" />)}
        </div>
        <div className="h-96 shimmer rounded-lg" />
      </div>
    )
  }

  if (!data) {
    return <EmptyState label="Analytics data could not be loaded" />
  }

  const summaryCards = [
    { label: 'Delivered Revenue', value: formatCurrency(data.summary.totalRevenue), tone: 'text-emerald-700' },
    { label: 'Open Sales Pipeline', value: formatCurrency(data.summary.openSalesValue), tone: 'text-blue-700' },
    { label: 'Inventory Value', value: formatCurrency(data.summary.stockValue), tone: 'text-slate-900' },
    { label: 'Open MFG Qty', value: data.summary.openManufacturingQty, tone: 'text-violet-700' },
  ]

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600">Decision intelligence</p>
          <h1 className="mt-2 text-3xl font-bold text-slate-950">Analytics Command Center</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
            Live ERP signals across sales, procurement, manufacturing, inventory, and role coverage.
          </p>
        </div>
        <div className="flex gap-2">
          <a href="/reports" className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50">
            Open Reports
          </a>
          <a href="/procurement-queue" className="rounded-lg bg-slate-950 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-slate-800">
            Review Risks
          </a>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((card) => (
          <div key={card.label} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{card.label}</p>
            <p className={`mt-3 text-2xl font-bold ${card.tone}`}>{card.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Six Month Operating Trend</h2>
              <p className="text-xs text-slate-500">Sales value, purchase commitment, and manufacturing quantity.</p>
            </div>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.trend}>
                <defs>
                  <linearGradient id="sales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="purchases" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#d97706" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#d97706" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#94a3b8" />
                <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" />
                <Tooltip formatter={(value: any, name: any) => name === 'manufacturing' ? value : formatCurrency(value)} />
                <Area type="monotone" dataKey="sales" stroke="#2563eb" fill="url(#sales)" strokeWidth={2} />
                <Area type="monotone" dataKey="purchases" stroke="#d97706" fill="url(#purchases)" strokeWidth={2} />
                <Area type="monotone" dataKey="manufacturing" stroke="#7c3aed" fill="transparent" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold text-slate-900">Sales Status Mix</h2>
          <p className="text-xs text-slate-500">Order count by current state.</p>
          <div className="mt-5 h-72">
            {data.salesByStatus.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={data.salesByStatus} dataKey="count" nameKey="status" innerRadius={55} outerRadius={95} paddingAngle={4}>
                    {data.salesByStatus.map((entry, index) => (
                      <Cell key={entry.status} fill={chartColors[index % chartColors.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState label="No sales orders yet" />
            )}
          </div>
          <div className="mt-3 space-y-2">
            {data.salesByStatus.map((item, index) => (
              <div key={item.status} className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 text-slate-600">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: chartColors[index % chartColors.length] }} />
                  {item.status}
                </span>
                <span className="font-semibold text-slate-900">{item.count}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold text-slate-900">Inventory Value by Category</h2>
          <div className="mt-5 h-72">
            {data.inventoryByCategory.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.inventoryByCategory}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="category" tick={{ fontSize: 12 }} stroke="#94a3b8" />
                  <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" />
                  <Tooltip formatter={(value: any) => formatCurrency(value)} />
                  <Bar dataKey="stockValue" fill="#0f766e" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState label="No products yet" />
            )}
          </div>
        </section>

        <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold text-slate-900">Top Selling Products</h2>
          <div className="mt-5 space-y-3">
            {data.topProducts.length ? data.topProducts.map((product, index) => (
              <div key={product.sku} className="flex items-center justify-between rounded-lg border border-slate-100 p-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-xs font-bold text-slate-600">
                    {index + 1}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{product.name}</p>
                    <p className="text-xs text-slate-500">{product.sku} - Qty {product.quantity}</p>
                  </div>
                </div>
                <p className="text-sm font-bold text-slate-950">{formatCurrency(product.revenue)}</p>
              </div>
            )) : (
              <EmptyState label="Create sales orders to rank products" />
            )}
          </div>
        </section>
      </div>

      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">Operational Risk Watch</h2>
            <p className="text-xs text-slate-500">Low availability products that may block fulfillment.</p>
          </div>
          <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-red-700">
            {data.riskProducts.length} active
          </span>
        </div>
        <div className="mt-5 overflow-hidden rounded-lg border border-slate-200">
          <table className="data-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Vendor</th>
                <th>Free</th>
                <th>On Hand</th>
                <th>Reserved</th>
                <th>Severity</th>
              </tr>
            </thead>
            <tbody>
              {data.riskProducts.length ? data.riskProducts.map((product) => (
                <tr key={product.id}>
                  <td>
                    <p className="font-semibold text-slate-900">{product.name}</p>
                    <p className="text-xs text-slate-500">{product.sku}</p>
                  </td>
                  <td>{product.vendor}</td>
                  <td className="font-bold text-red-700">{product.free}</td>
                  <td>{product.onHand}</td>
                  <td>{product.reserved}</td>
                  <td>
                    <span className={product.severity === 'CRITICAL' ? 'badge bg-red-100 text-red-700 border-red-200' : 'badge bg-amber-100 text-amber-700 border-amber-200'}>
                      {product.severity}
                    </span>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">No active risk products.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
