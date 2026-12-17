import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const order = await prisma.purchaseOrder.findUniqueOrThrow({
      where: { id: params.id },
      include: {
        vendor: true,
        lines: { include: { product: true } },
      },
    })
    return NextResponse.json(order)
  } catch (error: any) {
    return NextResponse.json({ error: 'Purchase Order not found' }, { status: 404 })
  }
}
