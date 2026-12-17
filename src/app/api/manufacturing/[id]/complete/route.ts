import { NextRequest, NextResponse } from 'next/server'
import { onManufacturingOrderComplete } from '@/lib/procurement'

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const result = await onManufacturingOrderComplete(params.id)
    return NextResponse.json({
      message: `Manufacturing Order ${result.orderNo} completed — ${result.produced} units produced`,
    })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 })
  }
}
