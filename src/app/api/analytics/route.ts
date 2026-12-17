import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

function monthKey(date: Date) {
  return new Intl.DateTimeFormat('en-IN', { month: 'short' }).format(date)
}

function buildLastSixMonths() {
  const now = new Date()
  return Array.from({ length: 6 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1)
    return {
      key: `${date.getFullYear()}-${date.getMonth()}`,
      month: monthKey(date),
      sales: 0,
      purchases: 0,
      manufacturing: 0,
    }
  })
}

export async function GET() {
  try {
    const [
      salesOrders,
      purchaseOrders,
      manufacturingOrders,
      products,
      users,
    ] = await Promise.all([
      prisma.salesOrder.findMany({
        include: {
          customer: { select: { name: true } },
          lines: {
            include: {
              product: { select: { name: true, sku: true, category: true } },
            },
          },
        },
      }),
      prisma.purchaseOrder.findMany({
        include: { vendor: { select: { name: true } } },
      }),
      prisma.manufacturingOrder.findMany({
        include: {
          product: { select: { name: true } },
          workOrders: { select: { status: true } },
        },
      }),
      prisma.product.findMany({
        include: { vendor: { select: { name: true } } },
      }),
      prisma.user.findMany({
        select: { id: true, name: true, email: true, role: true, createdAt: true },
        orderBy: { role: 'asc' },
      }),
    ])

    const trend = buildLastSixMonths()
    const trendIndex = new Map(trend.map((item) => [item.key, item]))

    salesOrders.forEach((order) => {
      const createdAt = new Date(order.createdAt)
      const row = trendIndex.get(`${createdAt.getFullYear()}-${createdAt.getMonth()}`)
      if (row) row.sales += Number(order.totalAmount)
    })

    purchaseOrders.forEach((order) => {
      const createdAt = new Date(order.createdAt)
      const row = trendIndex.get(`${createdAt.getFullYear()}-${createdAt.getMonth()}`)
      if (row) row.purchases += Number(order.totalAmount)
    })

    manufacturingOrders.forEach((order) => {
      const createdAt = new Date(order.createdAt)
      const row = trendIndex.get(`${createdAt.getFullYear()}-${createdAt.getMonth()}`)
      if (row) row.manufacturing += Number(order.quantity)
    })

    const salesByStatus = Object.values(
      salesOrders.reduce<Record<string, { status: string; count: number; amount: number }>>((acc, order) => {
        acc[order.status] ??= { status: order.status, count: 0, amount: 0 }
        acc[order.status].count += 1
        acc[order.status].amount += Number(order.totalAmount)
        return acc
      }, {}),
    )

    const manufacturingByStatus = Object.values(
      manufacturingOrders.reduce<Record<string, { status: string; count: number }>>((acc, order) => {
        acc[order.status] ??= { status: order.status, count: 0 }
        acc[order.status].count += 1
        return acc
      }, {}),
    )

    const inventoryByCategory = Object.values(
      products.reduce<Record<string, { category: string; stockValue: number; items: number }>>((acc, product) => {
        acc[product.category] ??= { category: product.category, stockValue: 0, items: 0 }
        acc[product.category].items += 1
        acc[product.category].stockValue += Number(product.costPrice) * Number(product.onHandQty)
        return acc
      }, {}),
    )

    const topProducts = Object.values(
      salesOrders.flatMap((order) => order.lines).reduce<Record<string, {
        name: string
        sku: string
        quantity: number
        revenue: number
      }>>((acc, line) => {
        acc[line.productId] ??= {
          name: line.product.name,
          sku: line.product.sku,
          quantity: 0,
          revenue: 0,
        }
        acc[line.productId].quantity += Number(line.quantity)
        acc[line.productId].revenue += Number(line.total)
        return acc
      }, {}),
    )
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5)

    const riskProducts = products
      .map((product) => {
        const onHand = Number(product.onHandQty)
        const reserved = Number(product.reservedQty)
        const free = onHand - reserved
        return {
          id: product.id,
          name: product.name,
          sku: product.sku,
          category: product.category,
          free,
          onHand,
          reserved,
          vendor: product.vendor?.name ?? 'Internal',
          severity: free <= 0 ? 'CRITICAL' : free < 5 ? 'WARNING' : 'HEALTHY',
        }
      })
      .filter((product) => product.severity !== 'HEALTHY')
      .sort((a, b) => a.free - b.free)
      .slice(0, 6)

    const totalRevenue = salesOrders
      .filter((order) => order.status === 'DELIVERED')
      .reduce((sum, order) => sum + Number(order.totalAmount), 0)
    const openSalesValue = salesOrders
      .filter((order) => ['DRAFT', 'CONFIRMED', 'PARTIALLY_DELIVERED'].includes(order.status))
      .reduce((sum, order) => sum + Number(order.totalAmount), 0)
    const stockValue = products.reduce(
      (sum, product) => sum + Number(product.costPrice) * Number(product.onHandQty),
      0,
    )
    const openManufacturingQty = manufacturingOrders
      .filter((order) => !['COMPLETED', 'CANCELLED'].includes(order.status))
      .reduce((sum, order) => sum + Number(order.quantity), 0)

    return NextResponse.json({
      summary: {
        totalRevenue,
        openSalesValue,
        stockValue,
        openManufacturingQty,
        products: products.length,
        users: users.length,
      },
      trend,
      salesByStatus,
      manufacturingByStatus,
      inventoryByCategory,
      topProducts,
      riskProducts,
      usersByRole: Object.values(
        users.reduce<Record<string, { role: string; count: number }>>((acc, user) => {
          acc[user.role] ??= { role: user.role, count: 0 }
          acc[user.role].count += 1
          return acc
        }, {}),
      ),
    })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
