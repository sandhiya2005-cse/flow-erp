import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const product = await prisma.product.findUniqueOrThrow({
      where: { id: params.id },
      include: {
        vendor: true,
        bom: {
          include: {
            components: {
              include: { product: true },
            },
            operations: { orderBy: { sequence: 'asc' } },
          },
        },
      },
    })

    return NextResponse.json(product)
  } catch (error: any) {
    return NextResponse.json({ error: 'Product not found' }, { status: 404 })
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await req.json()

    const product = await prisma.product.update({
      where: { id: params.id },
      data: {
        name: body.name,
        sku: body.sku,
        costPrice: body.costPrice,
        salePrice: body.salePrice,
        category: body.category,
        unit: body.unit,
        procurementStrategy: body.procurementStrategy,
        procurementType: body.procurementType,
        vendorId: body.vendorId || null,
      },
    })

    return NextResponse.json(product)
  } catch (error: any) {
    if (error.code === 'P2002') {
      return NextResponse.json({ error: 'SKU already exists' }, { status: 409 })
    }
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await prisma.product.delete({
      where: { id: params.id },
    })
    return NextResponse.json({ message: 'Product deleted' })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
