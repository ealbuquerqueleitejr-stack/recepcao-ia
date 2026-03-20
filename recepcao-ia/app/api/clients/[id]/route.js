// app/api/clients/[id]/route.js
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-options';
import { adminDb } from '@/lib/firebase-admin';

async function getOwnedClient(session, id) {
  const doc = await adminDb.collection('clients').doc(id).get();
  if (!doc.exists) return null;
  const data = doc.data();
  if (data.userId !== session.user.id) return null; // ownership check
  return { id: doc.id, ...data };
}

export async function GET(req, { params }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const client = await getOwnedClient(session, params.id);
  if (!client) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  // Also fetch messages
  const msgSnap = await adminDb
    .collection('messages')
    .where('clientId', '==', params.id)
    .orderBy('createdAt', 'asc')
    .get();

  const messages = msgSnap.docs.map(d => ({ id: d.id, ...d.data() }));
  return NextResponse.json({ ...client, messages });
}

export async function PATCH(req, { params }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const client = await getOwnedClient(session, params.id);
  if (!client) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const body = await req.json();
  const allowed = ['name', 'interests', 'objections', 'notes', 'tags'];
  const updates = {};
  for (const key of allowed) {
    if (body[key] !== undefined) updates[key] = body[key];
  }
  updates.updatedAt = new Date().toISOString();

  await adminDb.collection('clients').doc(params.id).update(updates);
  return NextResponse.json({ ok: true });
}

export async function DELETE(req, { params }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const client = await getOwnedClient(session, params.id);
  if (!client) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  // Delete client + all their messages
  const batch = adminDb.batch();
  batch.delete(adminDb.collection('clients').doc(params.id));
  const msgs = await adminDb.collection('messages').where('clientId', '==', params.id).get();
  msgs.forEach(d => batch.delete(d.ref));
  await batch.commit();

  return NextResponse.json({ ok: true });
}
