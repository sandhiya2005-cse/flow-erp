import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { logAction } from '@/lib/audit'

export async function GET() {
  try {
    const vendors = await prisma.vendor.findMany({
      orderBy: { name: 'asc' },
    })
    return NextResponse.json(vendors)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const vendor = await prisma.vendor.create({
      data: {
        name: body.name,
        email: body.email || null,
        phone: body.phone || null,
        address: body.address || null,
      },
    })
    
    await logAction('CREATE', 'Vendor', vendor.id, `Created vendor ${vendor.name}`)
    
    return NextResponse.json(vendor, { status: 201 })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
