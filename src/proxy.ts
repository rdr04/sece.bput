import { NextResponse, type NextRequest } from 'next/server';
export function proxy(request: NextRequest) {
  if (process.env.NODE_ENV !== 'development') return new NextResponse('Workspace unavailable until secure authentication is implemented.', {status: 503, headers: {'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex'}});
  return NextResponse.next();
}
export const config = {matcher: ['/student/:path*', '/council/software-head/:path*', '/dev/:path*', '/login', '/activate', '/verify-otp', '/forgot-password', '/welcome']};
