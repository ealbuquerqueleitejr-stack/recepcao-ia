// app/api/clients/route.js
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-options';
import { adminDb } from '@/lib/firebase-admin';

async function getSession(req) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return null;
  return session;
}

// GET /api/clients  –  list all clients for the logged-in user
export async function GET(req) {
  const session = await getSession(req);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const snap = await adminDb
    .collection('clients')
    .where('userId', '==', session.user.id)
    .orderBy('updatedAt', 'desc')
    .get();

  const clients = snap.docs.map(d => ({ id: d.id, ...d.data() }));
  return NextResponse.json(clients);
}

// POST /api/clients  –  create a new client
export async function POST(req) {
  const session = await getSession(req);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json();
  const now = new Date().toISOString();

  const ref = await adminDb.collection('clients').add({
    userId:     session.user.id,
    name:       body.name || 'Cliente',
    interests:  body.interests || [],
    objections: [],
    notes:      '',
    tags:       body.tags || [],
    createdAt:  now,
    updatedAt:  now,
  });

  return NextResponse.json({ id: ref.id });
}
