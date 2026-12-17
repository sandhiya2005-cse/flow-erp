import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await prisma.manufacturingOrder.update({
      where: { id: params.id },
      data: { status: 'CONFIRMED' },
    })
    return NextResponse.json({ message: 'Manufacturing Order confirmed' })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 })
  }
}
