import { withAuth } from 'next-auth/middleware'
import { NextResponse } from 'next/server'

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token
    const path = req.nextUrl.pathname
    const role = token?.role as string

    if (!role) return NextResponse.redirect(new URL('/login', req.url))
    
    // Unassigned users should only access /pending-access
    if (role === 'UNASSIGNED' && path !== '/pending-access') {
      return NextResponse.redirect(new URL('/pending-access', req.url))
    }
    // Any other user trying to access /pending-access should go to dashboard
    if (role !== 'UNASSIGNED' && path === '/pending-access') {
      return NextResponse.redirect(new URL('/dashboard', req.url))
    }

    const roleAccess: Record<string, string[]> = {
      ADMIN: ['/'], // Admin can access all routes
      OWNER: ['/dashboard', '/analytics', '/reports'],
      SALES: ['/dashboard', '/sales', '/products'],
      PURCHASE: ['/dashboard', '/purchase', '/procurement-queue', '/products'],
      MANUFACTURING: ['/dashboard', '/manufacturing', '/products'],
      INVENTORY: ['/dashboard', '/inventory', '/stock-ledger', '/products'],
    }

    if (role !== 'ADMIN' && role !== 'UNASSIGNED') {
      const allowedPaths = roleAccess[role] || []
      // Check if path is in allowed paths or starts with an allowed path (for dynamic routes like /sales/[id])
      const isAllowed = allowedPaths.some(p => path === p || path.startsWith(p + '/'))
      
      if (!isAllowed) {
        return NextResponse.redirect(new URL('/dashboard', req.url))
      }
    }
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
  }
)

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - login (auth pages)
     * - register
     */
    '/((?!api|_next/static|_next/image|favicon.ico|login|register).*)',
  ],
}
