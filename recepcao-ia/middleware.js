// middleware.js  –  Runs on the Edge; redirects unauthenticated users to /login
import { withAuth } from 'next-auth/middleware';

export default withAuth({
  pages: {
    signIn: '/login',
  },
});

// Protect everything EXCEPT login page and NextAuth API routes
export const config = {
  matcher: [
    '/((?!login|api/auth|_next/static|_next/image|favicon.ico).*)',
  ],
};
