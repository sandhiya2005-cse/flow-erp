'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useSession, signOut } from 'next-auth/react'

const navItems = [
  { 
    label: 'Dashboard', 
    href: '/dashboard', 
    icon: 'DA',
    section: 'Overview',
    roles: ['ADMIN', 'OWNER']
  },
  {
    label: 'Analytics',
    href: '/analytics',
    icon: 'AN',
    section: 'Overview',
    roles: ['ADMIN', 'OWNER']
  },
  {
    label: 'Reports',
    href: '/reports',
    icon: 'RP',
    section: 'Overview',
    roles: ['ADMIN', 'OWNER']
  },
  { 
    label: 'Products', 
    href: '/products', 
    icon: 'PR',
    section: 'Operations',
    roles: ['ADMIN', 'SALES', 'PURCHASE', 'MANUFACTURING', 'INVENTORY']
  },
  { 
    label: 'Sales Orders', 
    href: '/sales', 
    icon: 'SO',
    section: 'Operations',
    roles: ['ADMIN', 'SALES']
  },
  { 
    label: 'Purchase Orders', 
    href: '/purchase', 
    icon: 'PO',
    section: 'Operations',
    roles: ['ADMIN', 'PURCHASE']
  },
  { 
    label: 'Manufacturing', 
    href: '/manufacturing', 
    icon: 'MO',
    section: 'Operations',
    roles: ['ADMIN', 'MANUFACTURING']
  },
  {
    label: 'Procurement Queue',
    href: '/procurement-queue',
    icon: 'PQ',
    section: 'Control',
    roles: ['ADMIN', 'PURCHASE']
  },
  { 
    label: 'Inventory', 
    href: '/inventory', 
    icon: 'IN',
    section: 'Control',
    roles: ['ADMIN', 'INVENTORY']
  },
  { 
    label: 'Stock Ledger', 
    href: '/stock-ledger', 
    icon: 'SL',
    section: 'Control',
    roles: ['ADMIN', 'INVENTORY']
  },
  {
    label: 'Audit Logs',
    href: '/audit-logs',
    icon: 'AL',
    section: 'Control',
    roles: ['ADMIN']
  },
  {
    label: 'Users',
    href: '/users',
    icon: 'UR',
    section: 'Control',
    roles: ['ADMIN']
  },
]

export default function Sidebar() {
  const pathname = usePathname()
  const { data: session } = useSession()
  
  const userRole = (session?.user as any)?.role || 'UNASSIGNED'
  
  // Filter nav items by role
  const visibleNavItems = navItems.filter((item) => item.roles.includes(userRole))
  const sections = Array.from(new Set(visibleNavItems.map((item) => item.section)))

  return (
    <aside className="fixed left-0 top-0 z-50 flex h-screen w-[276px] flex-col border-r border-slate-200 bg-white text-slate-900">
      {/* Logo */}
      <div className="border-b border-slate-100 p-6">
        <Link href="/dashboard" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-950 text-lg font-black text-white shadow-sm">
            F
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-900">FlowERP</h1>
            <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">Shiv Furniture Works</p>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4">
        {sections.map((section) => (
          <div key={section} className="mb-5">
            <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">{section}</p>
            <div className="space-y-1">
              {visibleNavItems.filter((item) => item.section === section).map((item) => {
                const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`
                      group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all
                      ${isActive
                        ? 'bg-slate-100 text-slate-900 border border-slate-200/50 shadow-sm'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-950'
                      }
                    `}
                  >
                    <span className={`flex h-7 w-7 items-center justify-center rounded-md text-[10px] font-black ${isActive ? 'bg-slate-950 text-white' : 'bg-slate-100 text-slate-500 group-hover:bg-slate-200'}`}>
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                    {isActive && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-blue-600" />}
                  </Link>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* User section */}
      <div className="border-t border-slate-100 p-4">
        {session?.user && (
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-950 text-sm font-black text-white shadow-sm">
              {session.user.name?.charAt(0) || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate text-slate-900">{session.user.name}</p>
              <p className="text-[10px] uppercase tracking-wider text-slate-400">{userRole}</p>
            </div>
            <button
              onClick={() => signOut({ callbackUrl: '/login' })}
              className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-900"
              title="Sign out"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </button>
          </div>
        )}
      </div>
    </aside>
  )
}

