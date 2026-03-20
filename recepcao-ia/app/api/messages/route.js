// app/api/messages/route.js
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-options';
import { adminDb } from '@/lib/firebase-admin';

export async function POST(req) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { clientId, userMessage, aiResponse } = await req.json();

  // Verify ownership
  const clientDoc = await adminDb.collection('clients').doc(clientId).get();
  if (!clientDoc.exists || clientDoc.data().userId !== session.user.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const now = new Date().toISOString();
  const ref = await adminDb.collection('messages').add({
    clientId,
    userId:       session.user.id,
    userMessage,
    aiResponse,
    createdAt:    now,
  });

  // Update client's updatedAt
  await adminDb.collection('clients').doc(clientId).update({ updatedAt: now });

  return NextResponse.json({ id: ref.id });
}
