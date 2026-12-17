import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const order = await prisma.salesOrder.findUniqueOrThrow({
      where: { id: params.id },
      include: {
        customer: true,
        lines: {
          include: {
            product: {
              include: {
                bom: {
                  include: {
                    components: { include: { product: true } },
                  },
                },
              },
            },
          },
        },
      },
    })

    return NextResponse.json(order)
  } catch (error: any) {
    return NextResponse.json({ error: 'Sales Order not found' }, { status: 404 })
  }
}
