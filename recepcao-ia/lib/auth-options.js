// lib/auth-options.js  –  Single source of truth for NextAuth config
import GoogleProvider from 'next-auth/providers/google';
import { adminDb } from './firebase-admin';

export const authOptions = {
  providers: [
    GoogleProvider({
      clientId:     process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
  ],
  callbacks: {
    async signIn({ user }) {
      try {
        const ref = adminDb.collection('users').doc(user.id || user.email);
        const snap = await ref.get();
        if (!snap.exists) {
          await ref.set({ name: user.name, email: user.email, image: user.image, createdAt: new Date().toISOString(), plan: 'free' });
        }
      } catch {}
      return true;
    },
    async session({ session, token }) {
      if (token?.sub) session.user.id = token.sub;
      return session;
    },
    async jwt({ token }) { return token; },
  },
  pages: { signIn: '/login' },
  session: { strategy: 'jwt' },
};
