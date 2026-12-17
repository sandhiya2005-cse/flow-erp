'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { formatCurrency, getStatusColor } from '@/lib/utils'

interface DashboardData {
  kpis: {
    pendingDeliveries: number
    openMOs: number
    lowStockProducts: number
    totalRevenue: number
    totalProducts: number
    totalCustomers: number
  }
  recentSOs: any[]
  recentPOs: any[]
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/dashboard')
      .then(r => r.json())
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="h-8 w-48 shimmer rounded-lg" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1,2,3,4].map(i => (
            <div key={i} className="h-32 shimmer rounded-xl" />
          ))}
        </div>
      </div>
    )
  }

  const kpis = data?.kpis

  const kpiCards = [
    {
      label: 'Pending Deliveries',
      value: kpis?.pendingDeliveries || 0,
      icon: '🚚',
      gradient: 'from-blue-500 to-indigo-600',
      bgGlow: 'bg-blue-500/10',
      href: '/sales',
    },
    {
      label: 'Open Manufacturing',
      value: kpis?.openMOs || 0,
      icon: '🏭',
      gradient: 'from-violet-500 to-purple-600',
      bgGlow: 'bg-violet-500/10',
      href: '/manufacturing',
    },
    {
      label: 'Low Stock Items',
      value: kpis?.lowStockProducts || 0,
      icon: '⚠️',
      gradient: 'from-amber-500 to-orange-600',
      bgGlow: 'bg-amber-500/10',
      href: '/inventory',
    },
    {
      label: 'Total Revenue',
      value: formatCurrency(kpis?.totalRevenue || 0),
      icon: '💰',
      gradient: 'from-emerald-500 to-green-600',
      bgGlow: 'bg-emerald-500/10',
      href: '/sales',
      isAmount: true,
    },
  ]

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-sm text-slate-500 mt-1">Shiv Furniture Works — Manufacturing Overview</p>
        </div>
        <Link
          href="/procurement-queue"
          className="px-4 py-2.5 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl text-sm font-semibold hover:from-blue-600 hover:to-indigo-700 transition-all shadow-lg shadow-blue-500/20 flex items-center gap-2"
        >
          <span>⚡</span>
          Procurement Queue
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((kpi, i) => (
          <Link
            key={i}
            href={kpi.href}
            className="bg-white rounded-xl border border-slate-200/60 p-5 card-hover group"
          >
            <div className="flex items-start justify-between mb-3">
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${kpi.gradient} flex items-center justify-center text-lg shadow-lg group-hover:scale-110 transition-transform`}>
                {kpi.icon}
              </div>
            </div>
            <p className="text-2xl font-bold text-slate-900">
              {kpi.isAmount ? kpi.value : kpi.value}
            </p>
            <p className="text-sm text-slate-500 mt-1">{kpi.label}</p>
          </Link>
        ))}
      </div>

      {/* Quick Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-slate-200/60 p-5 card-hover">
          <div className="flex items-center gap-2 mb-1">
            <span>📦</span>
            <p className="text-sm font-semibold text-slate-700">Total Products</p>
          </div>
          <p className="text-3xl font-bold text-slate-900">{kpis?.totalProducts || 0}</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200/60 p-5 card-hover">
          <div className="flex items-center gap-2 mb-1">
            <span>👥</span>
            <p className="text-sm font-semibold text-slate-700">Total Customers</p>
          </div>
          <p className="text-3xl font-bold text-slate-900">{kpis?.totalCustomers || 0}</p>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Sales Orders */}
        <div className="bg-white rounded-xl border border-slate-200/60 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-semibold text-slate-800">Recent Sales Orders</h3>
            <Link href="/sales" className="text-xs font-medium text-blue-600 hover:text-blue-700">View All →</Link>
          </div>
          <div className="divide-y divide-slate-100">
            {data?.recentSOs?.length ? data.recentSOs.map((so: any) => (
              <Link
                key={so.id}
                href={`/sales/${so.id}`}
                className="flex items-center justify-between px-5 py-3 hover:bg-slate-50 transition-colors"
              >
                <div>
                  <p className="text-sm font-medium text-slate-800">{so.orderNo}</p>
                  <p className="text-xs text-slate-500">{so.customer?.name}</p>
                </div>
                <div className="text-right">
                  <span className={`badge ${getStatusColor(so.status)}`}>{so.status}</span>
                  <p className="text-xs text-slate-500 mt-1">{formatCurrency(so.totalAmount)}</p>
                </div>
              </Link>
            )) : (
              <div className="px-5 py-8 text-center text-sm text-slate-400">
                No sales orders yet. <Link href="/sales" className="text-blue-500 hover:underline">Create one →</Link>
              </div>
            )}
          </div>
        </div>

        {/* Recent Purchase Orders */}
        <div className="bg-white rounded-xl border border-slate-200/60 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-semibold text-slate-800">Recent Purchase Orders</h3>
            <Link href="/purchase" className="text-xs font-medium text-blue-600 hover:text-blue-700">View All →</Link>
          </div>
          <div className="divide-y divide-slate-100">
            {data?.recentPOs?.length ? data.recentPOs.map((po: any) => (
              <Link
                key={po.id}
                href={`/purchase/${po.id}`}
                className="flex items-center justify-between px-5 py-3 hover:bg-slate-50 transition-colors"
              >
                <div>
                  <p className="text-sm font-medium text-slate-800">{po.orderNo}</p>
                  <p className="text-xs text-slate-500">{po.vendor?.name}</p>
                </div>
                <div className="text-right">
                  <span className={`badge ${getStatusColor(po.status)}`}>{po.status}</span>
                  <p className="text-xs text-slate-500 mt-1">{formatCurrency(po.totalAmount)}</p>
                </div>
              </Link>
            )) : (
              <div className="px-5 py-8 text-center text-sm text-slate-400">
                No purchase orders yet. <Link href="/purchase" className="text-blue-500 hover:underline">Create one →</Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
