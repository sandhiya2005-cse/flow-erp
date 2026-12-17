import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const limit = parseInt(searchParams.get('limit') || '100')
    const productId = searchParams.get('productId') || ''

    const entries = await prisma.stockLedger.findMany({
      where: productId ? { productId } : {},
      include: {
        product: { select: { id: true, name: true, sku: true, unit: true } },
      },
      orderBy: { timestamp: 'desc' },
      take: limit,
    })

    return NextResponse.json(entries)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
