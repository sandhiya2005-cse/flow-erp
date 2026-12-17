import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { getNextOrderNo } from '@/lib/procurement'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const status = searchParams.get('status') || ''

    const orders = await prisma.manufacturingOrder.findMany({
      where: status ? { status } : {},
      include: {
        product: { select: { id: true, name: true, sku: true, unit: true } },
        workOrders: { orderBy: { sequence: 'asc' } },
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
    const orderNo = await getNextOrderNo('MO')

    // Get the product's BoM
    let product = await prisma.product.findUniqueOrThrow({
      where: { id: body.productId },
      include: {
        bom: {
          include: {
            operations: { orderBy: { sequence: 'asc' } },
          },
        },
      },
    })

    // If the product has no Bill of Materials, auto-create a default empty BoM with an Assembly operation
    if (!product.bom) {
      const defaultBom = await prisma.boM.create({
        data: {
          productId: body.productId,
          operations: {
            create: [
              { name: 'Assembly', duration: 60, sequence: 1 },
            ],
          },
        },
        include: {
          operations: { orderBy: { sequence: 'asc' } },
        },
      })
      product = {
        ...product,
        bom: defaultBom,
      } as any
    }

    const bom = product.bom
    if (!bom) {
      return NextResponse.json({ error: 'Failed to initialize Bill of Materials' }, { status: 500 })
    }

    // Create MO with work orders from BoM operations
    const order = await prisma.manufacturingOrder.create({
      data: {
        orderNo,
        productId: body.productId,
        quantity: body.quantity,
        bomId: bom.id,
        status: 'DRAFT',
        sourceRef: body.sourceRef || null,
        workOrders: {
          create: bom.operations.map((op) => ({
            name: op.name,
            status: 'PENDING',
            sequence: op.sequence,
          })),
        },
      },
      include: {
        product: true,
        workOrders: { orderBy: { sequence: 'asc' } },
      },
    })

    return NextResponse.json(order, { status: 201 })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
