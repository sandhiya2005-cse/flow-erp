import prisma from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function logAction(
  action: 'CREATE' | 'UPDATE' | 'DELETE' | 'STATUS_CHANGE',
  entity: string,
  entityId: string,
  details?: string
) {
  try {
    const session = await getServerSession(authOptions)
    const userId = (session?.user as any)?.id || 'SYSTEM'

    await prisma.auditLog.create({
      data: {
        userId,
        action,
        entity,
        entityId,
        details,
      },
    })
  } catch (error) {
    console.error('Failed to write audit log:', error)
  }
}
