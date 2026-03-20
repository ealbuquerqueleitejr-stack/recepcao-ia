// lib/auth.js  –  Helper to protect API routes server-side
import { getServerSession } from 'next-auth';
import { authOptions } from './auth-options';

export async function requireAuth(req) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return { error: 'Unauthorized', status: 401 };
  }
  return { userId: session.user.id, user: session.user };
}
