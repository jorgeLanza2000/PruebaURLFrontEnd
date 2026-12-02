import { NextRequest, NextResponse } from 'next/server';

export function proxy(request: NextRequest) {
  const token = request.cookies.get('accessToken')?.value;

  const { pathname } = request.nextUrl;

  const isPrivateRoute =
    pathname === '/home' ||
    pathname.startsWith('/home/') ||
    pathname === '/activity/create' ||
    pathname.startsWith('/activity/');

  const isLoginRoute = pathname === '/auth/login';

  // Usuario no autenticado intentando acceder a ruta privada
  if (isPrivateRoute && !token) {
    return NextResponse.redirect(new URL('/auth/login', request.url));
  }

  // Usuario autenticado intentando acceder al login
  if (isLoginRoute && token) {
    return NextResponse.redirect(new URL('/home', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/home/:path*', '/auth/login', '/activity/:path*'],
};
