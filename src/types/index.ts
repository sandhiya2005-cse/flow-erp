// Type augmentations for NextAuth
import 'next-auth'

declare module 'next-auth' {
  interface Session {
    user: {
      id: string
      name: string
      email: string
      role: string
    }
  }

  interface User {
    role: string
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string
    role: string
  }
}

// App-wide types
export type UserRole = 'ADMIN' | 'SALES' | 'PURCHASE' | 'MANUFACTURING' | 'INVENTORY' | 'OWNER'

export type ProcurementStrategy = 'MTS' | 'MTO'
export type ProcurementType = 'PURCHASE' | 'MANUFACTURE'

export type SalesOrderStatus = 'DRAFT' | 'CONFIRMED' | 'PARTIALLY_DELIVERED' | 'DELIVERED' | 'CANCELLED'
export type PurchaseOrderStatus = 'DRAFT' | 'CONFIRMED' | 'PARTIALLY_RECEIVED' | 'RECEIVED' | 'CANCELLED'
export type ManufacturingOrderStatus = 'DRAFT' | 'CONFIRMED' | 'IN_PROGRESS' | 'QUALITY_CHECK' | 'COMPLETED' | 'CANCELLED'
export type WorkOrderStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED'

export type MovementType = 'SALE' | 'PURCHASE' | 'MFG_CONSUME' | 'MFG_PRODUCE' | 'RESERVE' | 'UNRESERVE' | 'ADJUSTMENT'

export interface ShortageItem {
  productId: string
  productName: string
  sku: string
  required: number
  available: number
  shortage: number
  severity: 'CRITICAL' | 'WARNING' | 'HEALTHY'
  procurementType: string
  sourceRef?: string
}
