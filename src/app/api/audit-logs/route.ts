import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

export async function GET() {
  try {
    const logs = await prisma.auditLog.findMany({
      orderBy: { timestamp: 'desc' },
      take: 100, // Show the most recent 100 actions
    })
    
    // Fetch users to map userId to names
    const users = await prisma.user.findMany({
      select: { id: true, name: true, email: true }
    })
    
    const userMap = users.reduce((acc, user) => {
      acc[user.id] = `${user.name} (${user.email})`
      return acc
    }, {} as Record<string, string>)
    
    const enhancedLogs = logs.map(log => ({
      ...log,
      userName: log.userId && userMap[log.userId] ? userMap[log.userId] : log.userId || 'System',
    }))

    return NextResponse.json(enhancedLogs)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
