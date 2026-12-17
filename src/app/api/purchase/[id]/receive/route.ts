import { NextRequest, NextResponse } from 'next/server'
import { onPurchaseOrderReceive } from '@/lib/procurement'

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const result = await onPurchaseOrderReceive(params.id)
    return NextResponse.json({
      message: `Purchase Order ${result.orderNo} received successfully`,
    })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 })
  }
}
