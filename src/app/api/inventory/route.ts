import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET(req: NextRequest) {
  try {
    const products = await prisma.product.findMany({
      select: {
        id: true,
        name: true,
        sku: true,
        category: true,
        unit: true,
        onHandQty: true,
        reservedQty: true,
        procurementStrategy: true,
        procurementType: true,
      },
      orderBy: { name: 'asc' },
    })

    const inventory = products.map((p) => ({
      ...p,
      freeQty: Number(p.onHandQty) - Number(p.reservedQty),
    }))

    return NextResponse.json(inventory)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
