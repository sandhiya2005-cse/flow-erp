import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const bom = await prisma.boM.findUnique({
      where: { productId: params.id },
      include: {
        components: {
          include: {
            product: { select: { id: true, name: true, sku: true, unit: true, onHandQty: true } },
          },
        },
        operations: { orderBy: { sequence: 'asc' } },
      },
    })

    return NextResponse.json(bom)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await req.json()

    // Upsert BoM - delete existing and recreate
    const existingBom = await prisma.boM.findUnique({
      where: { productId: params.id },
    })

    if (existingBom) {
      // Delete existing components and operations
      await prisma.boMComponent.deleteMany({ where: { bomId: existingBom.id } })
      await prisma.boMOperation.deleteMany({ where: { bomId: existingBom.id } })
      
      // Update with new components and operations
      const bom = await prisma.boM.update({
        where: { id: existingBom.id },
        data: {
          components: {
            create: body.components?.map((c: any) => ({
              productId: c.productId,
              quantity: c.quantity,
            })) || [],
          },
          operations: {
            create: body.operations?.map((o: any, i: number) => ({
              name: o.name,
              duration: o.duration || 0,
              sequence: i + 1,
            })) || [],
          },
        },
        include: {
          components: { include: { product: true } },
          operations: { orderBy: { sequence: 'asc' } },
        },
      })

      return NextResponse.json(bom)
    } else {
      // Create new BoM
      const bom = await prisma.boM.create({
        data: {
          productId: params.id,
          components: {
            create: body.components?.map((c: any) => ({
              productId: c.productId,
              quantity: c.quantity,
            })) || [],
          },
          operations: {
            create: body.operations?.map((o: any, i: number) => ({
              name: o.name,
              duration: o.duration || 0,
              sequence: i + 1,
            })) || [],
          },
        },
        include: {
          components: { include: { product: true } },
          operations: { orderBy: { sequence: 'asc' } },
        },
      })

      return NextResponse.json(bom, { status: 201 })
    }
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
