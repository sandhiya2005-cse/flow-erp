import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getNextOrderNo } from '@/lib/procurement'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const status = searchParams.get('status') || ''

    const orders = await prisma.salesOrder.findMany({
      where: status ? { status } : {},
      include: {
        customer: { select: { id: true, name: true } },
        lines: {
          include: {
            product: { select: { id: true, name: true, sku: true, unit: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(orders)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const orderNo = await getNextOrderNo('SO')

    // Calculate totals
    let totalAmount = 0
    const linesData = body.lines.map((line: any) => {
      const total = Number(line.quantity) * Number(line.unitPrice)
      totalAmount += total
      return {
        productId: line.productId,
        quantity: line.quantity,
        unitPrice: line.unitPrice,
        total,
      }
    })

    const order = await prisma.salesOrder.create({
      data: {
        orderNo,
        customerId: body.customerId,
        status: 'DRAFT',
        totalAmount,
        lines: {
          create: linesData,
        },
      },
      include: {
        customer: true,
        lines: { include: { product: true } },
      },
    })

    return NextResponse.json(order, { status: 201 })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
