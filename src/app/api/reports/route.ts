import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET() {
  try {
    const [
      salesOrders,
      purchaseOrders,
      manufacturingOrders,
      products,
      customers,
      vendors,
      users,
    ] = await Promise.all([
      prisma.salesOrder.findMany({
        include: {
          customer: { select: { name: true } },
          lines: { include: { product: { select: { name: true, sku: true } } } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.purchaseOrder.findMany({
        include: { vendor: { select: { name: true } } },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.manufacturingOrder.findMany({
        include: {
          product: { select: { name: true, sku: true } },
          workOrders: { select: { status: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.product.findMany({ include: { vendor: { select: { name: true } } } }),
      prisma.customer.count(),
      prisma.vendor.count(),
      prisma.user.count(),
    ])

    const deliveredRevenue = salesOrders
      .filter((order) => order.status === 'DELIVERED')
      .reduce((sum, order) => sum + Number(order.totalAmount), 0)
    const pipelineRevenue = salesOrders
      .filter((order) => ['DRAFT', 'CONFIRMED', 'PARTIALLY_DELIVERED'].includes(order.status))
      .reduce((sum, order) => sum + Number(order.totalAmount), 0)
    const purchaseCommitment = purchaseOrders
      .filter((order) => !['RECEIVED', 'CANCELLED'].includes(order.status))
      .reduce((sum, order) => sum + Number(order.totalAmount), 0)
    const stockValue = products.reduce(
      (sum, product) => sum + Number(product.costPrice) * Number(product.onHandQty),
      0,
    )
    const lowStock = products
      .map((product) => ({
        id: product.id,
        name: product.name,
        sku: product.sku,
        free: Number(product.onHandQty) - Number(product.reservedQty),
        onHand: Number(product.onHandQty),
        reserved: Number(product.reservedQty),
        vendor: product.vendor?.name ?? 'Internal',
      }))
      .filter((product) => product.free < 5)
      .sort((a, b) => a.free - b.free)

    const recommendations = [
      lowStock.length > 0
        ? `${lowStock.length} product(s) need reorder or production planning before new sales commitments.`
        : 'Inventory health is stable for current demo demand.',
      purchaseCommitment > 0
        ? 'Track pending purchase receipts to avoid production delays.'
        : 'No open purchase commitment is currently blocking cash flow.',
      pipelineRevenue > deliveredRevenue
        ? 'Sales pipeline is larger than delivered revenue; fulfillment speed is the next judging highlight.'
        : 'Delivered revenue is keeping pace with pipeline value.',
    ]

    return NextResponse.json({
      generatedAt: new Date().toISOString(),
      executive: {
        deliveredRevenue,
        pipelineRevenue,
        purchaseCommitment,
        stockValue,
        customers,
        vendors,
        users,
      },
      sales: {
        totalOrders: salesOrders.length,
        openOrders: salesOrders.filter((order) => !['DELIVERED', 'CANCELLED'].includes(order.status)).length,
        latest: salesOrders.slice(0, 5).map((order) => ({
          id: order.id,
          orderNo: order.orderNo,
          customer: order.customer.name,
          status: order.status,
          totalAmount: Number(order.totalAmount),
          createdAt: order.createdAt,
        })),
      },
      procurement: {
        totalOrders: purchaseOrders.length,
        openOrders: purchaseOrders.filter((order) => !['RECEIVED', 'CANCELLED'].includes(order.status)).length,
        latest: purchaseOrders.slice(0, 5).map((order) => ({
          id: order.id,
          orderNo: order.orderNo,
          vendor: order.vendor.name,
          status: order.status,
          totalAmount: Number(order.totalAmount),
          createdAt: order.createdAt,
        })),
      },
      manufacturing: {
        totalOrders: manufacturingOrders.length,
        openOrders: manufacturingOrders.filter((order) => !['COMPLETED', 'CANCELLED'].includes(order.status)).length,
        latest: manufacturingOrders.slice(0, 5).map((order) => ({
          id: order.id,
          orderNo: order.orderNo,
          product: order.product.name,
          status: order.status,
          quantity: Number(order.quantity),
          workOrders: order.workOrders.length,
          createdAt: order.createdAt,
        })),
      },
      inventory: {
        totalProducts: products.length,
        lowStock,
      },
      recommendations,
    })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
