import { NextRequest, NextResponse } from 'next/server'
import { onSalesOrderDeliver } from '@/lib/procurement'

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const result = await onSalesOrderDeliver(params.id)
    return NextResponse.json({
      message: `Sales Order ${result.orderNo} delivered successfully`,
    })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 })
  }
}
