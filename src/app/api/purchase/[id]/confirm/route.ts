import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await prisma.purchaseOrder.update({
      where: { id: params.id },
      data: { status: 'CONFIRMED' },
    })
    return NextResponse.json({ message: 'Purchase Order confirmed' })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 })
  }
}
