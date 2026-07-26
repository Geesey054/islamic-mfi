import { withAuth } from 'next-auth/middleware';

export default withAuth({
  pages: {
    signIn: '/login',
  },
});

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/branches/:path*',
    '/customers/:path*',
    '/groups/:path*',
    '/savings/:path*',
    '/shares/:path*',
    '/financing/:path*',
    '/accounting/:path*',
    '/reports/:path*',
    '/users/:path*',
    '/settings/:path*',
    '/risk/:path*',
    '/mobile-money/:path*',
  ],
};
