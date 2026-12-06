import { NextResponse, type NextRequest } from 'next/server';

// Which address shows the admin dashboard. Set ADMIN_HOST in Vercel:
//   Production: surreil-logistics-admin.vercel.app  (later: admin.surreil.com)
//   Local default: admin.localhost
// Use the name only: no https://, no slash, no port.
const ADMIN_HOSTNAME = process.env.ADMIN_HOST ?? 'admin.localhost';
const IS_PRODUCTION = process.env.VERCEL_ENV === 'production';

// Session checks run in the protected layouts after hydration.
export function middleware(req: NextRequest) {
  const hostname = (req.headers.get('host') ?? '').split(':')[0]; // drop the port
  const { pathname } = req.nextUrl;
  const isAdminPath = pathname === '/admin' || pathname.startsWith('/admin/');

  // Admin address: show the admin pages with clean URLs
  if (hostname === ADMIN_HOSTNAME) {
    if (isAdminPath || pathname === '/') {
      const url = req.nextUrl.clone();
      // Next.js can use its bind address in nextUrl during local development.
      url.hostname = ADMIN_HOSTNAME;
      url.pathname = pathname === '/' || pathname === '/admin'
        ? '/dashboard'
        : pathname.slice('/admin'.length);
      return NextResponse.redirect(url);
    }
    // admin-host/x -> serve the page from /admin/x
    const url = req.nextUrl.clone();
    url.pathname = `/admin${pathname}`;
    return NextResponse.rewrite(url);
  }

  // Main address in production: admin pages do not exist here.
  // (Preview and staging links keep /admin open for UI review.)
  if (IS_PRODUCTION && isAdminPath) {
    return new NextResponse('Not found', { status: 404 });
  }

  return NextResponse.next();
}

// Skip Next.js internals and files served at the root of public/.
export const config = {
  matcher: ['/((?!_next/|[^/]+\\.[^/]+$).*)'],
};
