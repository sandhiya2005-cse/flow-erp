import { type ClassValue, clsx } from 'clsx'

export function cn(...inputs: ClassValue[]) {
  return inputs.filter(Boolean).join(' ')
}

export function formatCurrency(amount: number | string): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(Number(amount))
}

export function formatDate(date: Date | string): string {
  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(date))
}

export function formatDateShort(date: Date | string): string {
  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
  }).format(new Date(date))
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    // Sales Order
    DRAFT: 'bg-slate-100 text-slate-700 border-slate-200',
    CONFIRMED: 'bg-blue-100 text-blue-700 border-blue-200',
    PARTIALLY_DELIVERED: 'bg-amber-100 text-amber-700 border-amber-200',
    DELIVERED: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    CANCELLED: 'bg-red-100 text-red-700 border-red-200',
    // Purchase Order
    PARTIALLY_RECEIVED: 'bg-amber-100 text-amber-700 border-amber-200',
    RECEIVED: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    // Manufacturing Order
    IN_PROGRESS: 'bg-violet-100 text-violet-700 border-violet-200',
    QUALITY_CHECK: 'bg-cyan-100 text-cyan-700 border-cyan-200',
    COMPLETED: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    // Work Order
    PENDING: 'bg-slate-100 text-slate-700 border-slate-200',
    // Severity
    CRITICAL: 'bg-red-100 text-red-700 border-red-200',
    WARNING: 'bg-amber-100 text-amber-700 border-amber-200',
    HEALTHY: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  }
  return colors[status] || 'bg-gray-100 text-gray-700 border-gray-200'
}

export function getMovementColor(type: string): string {
  switch (type) {
    case 'PURCHASE':
    case 'MFG_PRODUCE':
      return 'text-emerald-600'
    case 'SALE':
    case 'MFG_CONSUME':
      return 'text-red-600'
    case 'RESERVE':
    case 'UNRESERVE':
      return 'text-blue-600'
    default:
      return 'text-gray-600'
  }
}

export function getSeverity(free: number, onHand: number): 'CRITICAL' | 'WARNING' | 'HEALTHY' {
  if (free <= 0) return 'CRITICAL'
  if (free < onHand * 0.25) return 'WARNING'
  return 'HEALTHY'
}
