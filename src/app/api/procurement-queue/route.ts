import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { freeQty } from '@/lib/procurement'

export async function GET(req: NextRequest) {
  try {
    // Get all products that might have shortages
    const products = await prisma.product.findMany({
      include: {
        bom: {
          include: {
            components: {
              include: { product: true },
            },
          },
        },
      },
    })

    // Get pending/confirmed SOs that haven't been delivered
    const pendingOrders = await prisma.salesOrder.findMany({
      where: { status: { in: ['CONFIRMED'] } },
      include: {
        lines: { include: { product: true } },
      },
    })

    // Get pending MOs
    const pendingMOs = await prisma.manufacturingOrder.findMany({
      where: { status: { in: ['DRAFT', 'CONFIRMED', 'IN_PROGRESS'] } },
      include: { product: true },
    })

    // Build procurement queue
    const queue: any[] = []

    for (const product of products) {
      const free = freeQty(product)
      const onHand = Number(product.onHandQty)
      
      // Determine severity
      let severity: 'CRITICAL' | 'WARNING' | 'HEALTHY' = 'HEALTHY'
      if (free <= 0) severity = 'CRITICAL'
      else if (free < 5) severity = 'WARNING'

      // Find related pending MOs
      const relatedMOs = pendingMOs.filter(mo => mo.productId === product.id)
      
      // Find pending demand from SOs
      const demand = pendingOrders.reduce((total, so) => {
        const line = so.lines.find(l => l.productId === product.id)
        return total + (line ? Number(line.quantity) : 0)
      }, 0)

      if (severity !== 'HEALTHY' || demand > 0 || relatedMOs.length > 0) {
        queue.push({
          productId: product.id,
          productName: product.name,
          sku: product.sku,
          category: product.category,
          onHand,
          reserved: Number(product.reservedQty),
          free,
          demand,
          severity,
          procurementType: product.procurementType,
          pendingMOs: relatedMOs.length,
          relatedMOs: relatedMOs.map(mo => ({
            id: mo.id,
            orderNo: mo.orderNo,
            quantity: Number(mo.quantity),
            status: mo.status,
          })),
        })
      }
    }

    // Sort by severity: CRITICAL first, then WARNING, then HEALTHY
    const severityOrder = { CRITICAL: 0, WARNING: 1, HEALTHY: 2 }
    queue.sort((a, b) => severityOrder[a.severity as keyof typeof severityOrder] - severityOrder[b.severity as keyof typeof severityOrder])

    return NextResponse.json(queue)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
