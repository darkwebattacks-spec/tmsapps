import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Routes that don't require authentication
const publicRoutes = [
  '/login',
  '/signup',
  '/forgot-password',
  '/reset-password',
  '/api/auth/login',
  '/api/auth/signup',
  '/api/auth/register',
]

// Role-based route access configuration
const roleRoutes: Record<string, string[]> = {
  'SUPER_ADMIN': ['/admin', '/tenants', '/users', '/shipments', '/trips', '/vendors', '/analytics', '/settings'],
  'ADMIN': ['/admin', '/shipments', '/trips', '/marketplace', '/vendors', '/fleet', '/customers', '/billing', '/analytics', '/settings'],
  'DISPATCHER': ['/dispatcher', '/dispatch', '/shipments', '/trips', '/marketplace', '/fleet', '/drivers'],
  'VENDOR': ['/vendor', '/load-board', '/trips', '/fleet', '/drivers', '/settlements', '/profile'],
  'DRIVER': ['/driver', '/driver/trips', '/driver/documents', '/driver/profile'],
  'SHIPPER': ['/shipper', '/shipments', '/track', '/billing', '/documents', '/profile'],
  'FINANCE': ['/finance', '/billing', '/payments', '/payouts', '/settlements', '/analytics'],
  'OPERATIONS': ['/operations', '/shipments', '/trips', '/vendors', '/analytics'],
}

// Check if a route is public
function isPublicRoute(pathname: string): boolean {
  return publicRoutes.some(route => pathname.startsWith(route))
}

// Check if user can access a specific route based on role
function canAccessRoute(role: string, pathname: string): boolean {
  const allowedRoutes = roleRoutes[role] || []

  // Check if the pathname starts with any of the allowed routes
  return allowedRoutes.some(route => {
    // Exact match
    if (pathname === route) return true
    // Path starts with route (sub-routes)
    if (pathname.startsWith(route + '/')) return true
    return false
  })
}

// Get dashboard path for role
function getDashboardPath(role: string): string {
  const dashboardPaths: Record<string, string> = {
    'SUPER_ADMIN': '/admin',
    'ADMIN': '/admin',
    'DISPATCHER': '/dispatcher',
    'VENDOR': '/vendor',
    'DRIVER': '/driver',
    'SHIPPER': '/shipper',
    'FINANCE': '/finance',
    'OPERATIONS': '/operations',
  }
  return dashboardPaths[role] || '/login'
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  
  // Log for debugging production issues
  const requestId = Math.random().toString(36).substring(7);
  const forwardedProto = request.headers.get('x-forwarded-proto');
  const forwardedHost = request.headers.get('x-forwarded-host') || request.headers.get('host');

  // Allow public routes
  if (isPublicRoute(pathname)) {
    return NextResponse.next()
  }

  // Allow static files and Next.js internals
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/favicon') ||
    pathname.includes('.') // Static files
  ) {
    return NextResponse.next()
  }

  // Get session cookie
  const sessionCookie = request.cookies.get('tms_session')
  
  // Log session cookie status for debugging
  console.log(`[Middleware ${requestId}] ${pathname} - Session cookie: ${sessionCookie ? 'present' : 'missing'} - Proto: ${forwardedProto} - Host: ${forwardedHost}`);

  // No session - redirect to login
  if (!sessionCookie) {
    console.log(`[Middleware ${requestId}] No session - redirecting to login`);
    const loginUrl = new URL('/login', request.url)
    return NextResponse.redirect(loginUrl)
  }

  // For API routes, let them handle their own auth
  if (pathname.startsWith('/api/')) {
    return NextResponse.next()
  }

  // For protected pages, we need to verify the session
  // Since we can't access the database from middleware, we'll let the page components handle role verification
  // The middleware just ensures there's a session cookie present

  return NextResponse.next()
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
}
