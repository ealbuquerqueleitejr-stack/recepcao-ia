// app/api/procedures/route.js
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-options';
import { adminDb } from '@/lib/firebase-admin';

export async function GET(req) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const snap = await adminDb
    .collection('procedures')
    .where('userId', '==', session.user.id)
    .orderBy('name', 'asc')
    .get();

  return NextResponse.json(snap.docs.map(d => ({ id: d.id, ...d.data() })));
}

// PUT replaces all procedures for the user (bulk save)
export async function PUT(req) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const procedures = await req.json();

  // Delete existing then re-create (simple strategy for MVP)
  const batch = adminDb.batch();
  const existing = await adminDb.collection('procedures').where('userId', '==', session.user.id).get();
  existing.forEach(d => batch.delete(d.ref));

  for (const p of procedures) {
    const ref = adminDb.collection('procedures').doc();
    batch.set(ref, {
      userId:         session.user.id,
      name:           p.name,
      price:          p.price || '',
      paymentOptions: p.payment || [],
      notes:          p.notes || '',
      createdAt:      new Date().toISOString(),
    });
  }

  await batch.commit();
  return NextResponse.json({ ok: true, count: procedures.length });
}
