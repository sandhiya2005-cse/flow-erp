import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const order = await prisma.manufacturingOrder.findUniqueOrThrow({
      where: { id: params.id },
      include: {
        product: true,
        workOrders: { orderBy: { sequence: 'asc' } },
      },
    })

    // Get BoM details
    const bom = await prisma.boM.findUniqueOrThrow({
      where: { id: order.bomId },
      include: {
        components: {
          include: {
            product: {
              select: { id: true, name: true, sku: true, unit: true, onHandQty: true, reservedQty: true },
            },
          },
        },
      },
    })

    return NextResponse.json({ ...order, bom })
  } catch (error: any) {
    return NextResponse.json({ error: 'Manufacturing Order not found' }, { status: 404 })
  }
}
