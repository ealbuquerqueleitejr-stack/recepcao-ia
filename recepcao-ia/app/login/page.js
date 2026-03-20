'use client';
// app/login/page.js
import { signIn, useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function LoginPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (session) router.replace('/');
  }, [session, router]);

  if (status === 'loading') return <div style={s.loading}>Carregando...</div>;

  return (
    <div style={s.wrap}>
      <div style={s.card}>
        <div style={s.logo}>
          <div style={s.logoMark}>✦</div>
          <span style={s.logoText}>Recepção IA</span>
        </div>

        <h1 style={s.headline}>Respostas que convertem,<br />na velocidade do WhatsApp.</h1>
        <p style={s.sub}>Ferramenta de IA para recepcionistas de clínicas estéticas fecharem mais agendamentos.</p>

        <button style={s.googleBtn} onClick={() => signIn('google', { callbackUrl: '/' })}>
          <svg width="18" height="18" viewBox="0 0 24 24">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
          </svg>
          Entrar com Google
        </button>

        <p style={s.disclaimer}>Ao entrar, você concorda com os nossos termos de uso e política de privacidade.</p>
      </div>

      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #0b0d12; font-family: 'Poppins', sans-serif; -webkit-font-smoothing: antialiased; }
      `}</style>
    </div>
  );
}

const s = {
  wrap: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0b0d12', padding: '20px' },
  card: { width: '100%', maxWidth: 400, background: '#111318', border: '1px solid #252932', borderRadius: 20, padding: '40px 32px', display: 'flex', flexDirection: 'column', gap: 20, textAlign: 'center' },
  logo: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 },
  logoMark: { width: 36, height: 36, borderRadius: 10, background: '#c8f55a', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 },
  logoText: { fontSize: 20, fontWeight: 700, color: '#eef0f4', fontFamily: 'Poppins, sans-serif' },
  headline: { fontSize: 22, fontWeight: 700, color: '#eef0f4', lineHeight: 1.3, fontFamily: 'Poppins, sans-serif' },
  sub: { fontSize: 14, color: '#7f8899', lineHeight: 1.6, fontFamily: 'Poppins, sans-serif' },
  googleBtn: {
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
    padding: '14px 20px', background: '#fff', border: 'none', borderRadius: 12,
    color: '#111', fontSize: 15, fontWeight: 600, cursor: 'pointer',
    fontFamily: 'Poppins, sans-serif', transition: 'all 0.15s',
    marginTop: 4,
  },
  disclaimer: { fontSize: 11, color: '#444c5c', lineHeight: 1.5, fontFamily: 'Poppins, sans-serif' },
  loading: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0b0d12', color: '#eef0f4', fontFamily: 'Poppins, sans-serif' },
};
