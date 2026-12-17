import { NextRequest, NextResponse } from 'next/server'
import { onSalesOrderConfirm } from '@/lib/procurement'

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const result = await onSalesOrderConfirm(params.id)
    return NextResponse.json({
      message: `Sales Order ${result.orderNo} confirmed successfully`,
      shortages: result.shortages,
    })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 })
  }
}
