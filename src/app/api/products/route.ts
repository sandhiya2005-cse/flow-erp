import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { logAction } from '@/lib/audit'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const search = searchParams.get('search') || ''
    const category = searchParams.get('category') || ''
    
    const products = await prisma.product.findMany({
      where: {
        AND: [
          search ? {
            OR: [
              { name: { contains: search, mode: 'insensitive' } },
              { sku: { contains: search, mode: 'insensitive' } },
            ],
          } : {},
          category ? { category } : {},
        ],
      },
      include: {
        vendor: { select: { id: true, name: true } },
        bom: { 
          include: { 
            components: { 
              include: { product: { select: { id: true, name: true, sku: true, unit: true } } } 
            } 
          } 
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(products)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    
    const product = await prisma.product.create({
      data: {
        name: body.name,
        sku: body.sku,
        costPrice: body.costPrice || 0,
        salePrice: body.salePrice || 0,
        category: body.category || 'General',
        unit: body.unit || 'PCS',
        procurementStrategy: body.procurementStrategy || 'MTS',
        procurementType: body.procurementType || 'PURCHASE',
        vendorId: body.vendorId || null,
        onHandQty: body.onHandQty || 0,
      },
    })

    await logAction('CREATE', 'Product', product.id, `Created product ${product.name} (SKU: ${product.sku})`)

    return NextResponse.json(product, { status: 201 })
  } catch (error: any) {
    if (error.code === 'P2002') {
      return NextResponse.json({ error: 'SKU already exists' }, { status: 409 })
    }
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
