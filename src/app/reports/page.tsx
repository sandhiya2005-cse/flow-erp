'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { formatCurrency, formatDate, getStatusColor } from '@/lib/utils'

interface ReportsData {
  generatedAt: string
  executive: {
    deliveredRevenue: number
    pipelineRevenue: number
    purchaseCommitment: number
    stockValue: number
    customers: number
    vendors: number
    users: number
  }
  sales: {
    totalOrders: number
    openOrders: number
    latest: Array<{ id: string; orderNo: string; customer: string; status: string; totalAmount: number; createdAt: string }>
  }
  procurement: {
    totalOrders: number
    openOrders: number
    latest: Array<{ id: string; orderNo: string; vendor: string; status: string; totalAmount: number; createdAt: string }>
  }
  manufacturing: {
    totalOrders: number
    openOrders: number
    latest: Array<{ id: string; orderNo: string; product: string; status: string; quantity: number; workOrders: number; createdAt: string }>
  }
  inventory: {
    totalProducts: number
    lowStock: Array<{ id: string; name: string; sku: string; free: number; onHand: number; reserved: number; vendor: string }>
  }
  recommendations: string[]
}

function LoadingReport() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="h-10 w-80 shimmer rounded-lg" />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        {[1, 2, 3, 4].map((item) => <div key={item} className="h-28 shimmer rounded-lg" />)}
      </div>
      <div className="h-96 shimmer rounded-lg" />
    </div>
  )
}

export default function ReportsPage() {
  const [data, setData] = useState<ReportsData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/reports')
      .then((response) => response.json())
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <LoadingReport />

  if (!data) {
    return <div className="rounded-lg border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">Reports could not be loaded.</div>
  }

  const executiveCards = [
    { label: 'Delivered Revenue', value: formatCurrency(data.executive.deliveredRevenue) },
    { label: 'Open Pipeline', value: formatCurrency(data.executive.pipelineRevenue) },
    { label: 'Purchase Commitment', value: formatCurrency(data.executive.purchaseCommitment) },
    { label: 'Inventory Value', value: formatCurrency(data.executive.stockValue) },
  ]

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-600">Board ready</p>
          <h1 className="mt-2 text-3xl font-bold text-slate-950">Executive Reports</h1>
          <p className="mt-2 text-sm text-slate-500">
            Generated {formatDate(data.generatedAt)} for Shiv Furniture Works.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => window.print()}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50"
          >
            Print Report
          </button>
          <Link href="/analytics" className="rounded-lg bg-slate-950 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-slate-800">
            View Analytics
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {executiveCards.map((card) => (
          <div key={card.label} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{card.label}</p>
            <p className="mt-3 text-2xl font-bold text-slate-950">{card.value}</p>
          </div>
        ))}
      </div>

      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-base font-bold text-slate-900">Judge Summary</h2>
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="rounded-lg bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Network</p>
            <p className="mt-2 text-xl font-bold text-slate-950">{data.executive.customers} customers / {data.executive.vendors} vendors</p>
          </div>
          <div className="rounded-lg bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Team Coverage</p>
            <p className="mt-2 text-xl font-bold text-slate-950">{data.executive.users} configured users</p>
          </div>
          <div className="rounded-lg bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Inventory Watch</p>
            <p className="mt-2 text-xl font-bold text-slate-950">{data.inventory.lowStock.length} low stock items</p>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold text-slate-900">Sales Report</h2>
          <p className="mt-1 text-sm text-slate-500">{data.sales.openOrders} open of {data.sales.totalOrders} total orders.</p>
          <div className="mt-4 overflow-hidden rounded-lg border border-slate-200">
            <table className="data-table">
              <thead>
                <tr><th>Order</th><th>Customer</th><th>Status</th><th>Total</th></tr>
              </thead>
              <tbody>
                {data.sales.latest.map((order) => (
                  <tr key={order.id}>
                    <td>{order.orderNo}</td>
                    <td>{order.customer}</td>
                    <td><span className={`badge ${getStatusColor(order.status)}`}>{order.status}</span></td>
                    <td className="font-semibold">{formatCurrency(order.totalAmount)}</td>
                  </tr>
                ))}
                {!data.sales.latest.length && <tr><td colSpan={4} className="py-8 text-center text-slate-400">No sales orders yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold text-slate-900">Procurement Report</h2>
          <p className="mt-1 text-sm text-slate-500">{data.procurement.openOrders} open of {data.procurement.totalOrders} purchase orders.</p>
          <div className="mt-4 overflow-hidden rounded-lg border border-slate-200">
            <table className="data-table">
              <thead>
                <tr><th>Order</th><th>Vendor</th><th>Status</th><th>Total</th></tr>
              </thead>
              <tbody>
                {data.procurement.latest.map((order) => (
                  <tr key={order.id}>
                    <td>{order.orderNo}</td>
                    <td>{order.vendor}</td>
                    <td><span className={`badge ${getStatusColor(order.status)}`}>{order.status}</span></td>
                    <td className="font-semibold">{formatCurrency(order.totalAmount)}</td>
                  </tr>
                ))}
                {!data.procurement.latest.length && <tr><td colSpan={4} className="py-8 text-center text-slate-400">No purchase orders yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold text-slate-900">Manufacturing Report</h2>
          <p className="mt-1 text-sm text-slate-500">{data.manufacturing.openOrders} open of {data.manufacturing.totalOrders} manufacturing orders.</p>
          <div className="mt-4 overflow-hidden rounded-lg border border-slate-200">
            <table className="data-table">
              <thead>
                <tr><th>Order</th><th>Product</th><th>Status</th><th>Qty</th></tr>
              </thead>
              <tbody>
                {data.manufacturing.latest.map((order) => (
                  <tr key={order.id}>
                    <td>{order.orderNo}</td>
                    <td>{order.product}</td>
                    <td><span className={`badge ${getStatusColor(order.status)}`}>{order.status}</span></td>
                    <td className="font-semibold">{order.quantity}</td>
                  </tr>
                ))}
                {!data.manufacturing.latest.length && <tr><td colSpan={4} className="py-8 text-center text-slate-400">No manufacturing orders yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold text-slate-900">Action Recommendations</h2>
          <div className="mt-4 space-y-3">
            {data.recommendations.map((recommendation, index) => (
              <div key={recommendation} className="flex gap-3 rounded-lg border border-slate-100 bg-slate-50 p-4">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white text-xs font-bold text-blue-700 shadow-sm">
                  {index + 1}
                </span>
                <p className="text-sm leading-6 text-slate-700">{recommendation}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
