import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET(req: NextRequest) {
  try {
    const [
      pendingDeliveries,
      openMOs,
      lowStockProducts,
      totalRevenue,
      recentSOs,
      recentPOs,
      totalProducts,
      totalCustomers,
    ] = await Promise.all([
      // Pending deliveries (confirmed SOs)
      prisma.salesOrder.count({
        where: { status: 'CONFIRMED' },
      }),
      // Open Manufacturing Orders
      prisma.manufacturingOrder.count({
        where: { status: { in: ['DRAFT', 'CONFIRMED', 'IN_PROGRESS'] } },
      }),
      // Low stock products (freeQty < 5)
      prisma.product.findMany({
        where: {},
        select: { id: true, name: true, onHandQty: true, reservedQty: true },
      }).then(products => 
        products.filter(p => Number(p.onHandQty) - Number(p.reservedQty) < 5).length
      ),
      // Total revenue from delivered SOs
      prisma.salesOrder.aggregate({
        where: { status: 'DELIVERED' },
        _sum: { totalAmount: true },
      }),
      // Recent sales orders
      prisma.salesOrder.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: { customer: { select: { name: true } } },
      }),
      // Recent purchase orders
      prisma.purchaseOrder.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: { vendor: { select: { name: true } } },
      }),
      // Total products count
      prisma.product.count(),
      // Total customers
      prisma.customer.count(),
    ])

    return NextResponse.json({
      kpis: {
        pendingDeliveries,
        openMOs,
        lowStockProducts,
        totalRevenue: Number(totalRevenue._sum.totalAmount || 0),
        totalProducts,
        totalCustomers,
      },
      recentSOs,
      recentPOs,
    })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
