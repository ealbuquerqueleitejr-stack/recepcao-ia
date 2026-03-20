// app/api/generate/route.js  –  Server-side AI call (API key never exposed)
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-options';
import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

function buildSystemPrompt(client, procedures) {
  const hist = (client.messages || [])
    .map(m => `[${m.role === 'client' ? 'CLIENTE' : 'VOCÊ'}]: ${m.content || m.userMessage}`)
    .join('\n') || 'Sem histórico.';

  const procText = procedures.length
    ? procedures.map(p => {
        let l = `• ${p.name}`;
        if (p.price) l += ` — R$ ${p.price}`;
        if (p.paymentOptions?.length) l += ` (${p.paymentOptions.join(', ')})`;
        if (p.notes) l += ` | ${p.notes}`;
        return l;
      }).join('\n')
    : '(Procedimentos não configurados — ofereça avaliação gratuita.)';

  return `Você é Sofia, especialista em vendas de clínica estética. Responde mensagens de WhatsApp.

PROCEDIMENTOS DA CLÍNICA:
${procText}

REGRAS:
- Máximo 2–3 frases curtas. Seja direta.
- Se o cliente pergunta sobre procedimento que temos: use o preço REAL e formas de pagamento cadastradas.
- Se não temos: sugira consulta/avaliação gratuita.
- SEMPRE termine com CTA: agendar, confirmar horário ou pergunta de fechamento.
- Objeção de preço → ancore o valor (parcelamento, custo mensal, durabilidade).
- "Vou pensar" → urgência suave + ofereça reservar horário sem compromisso.
- "Dói?" → tranquilize (anestesia tópica disponível).
- Tom: caloroso, confiante, natural. Nunca robótico. Sem "Claro!" ou "Olá!" no início.
- Emojis: máximo 2. Nunca revele que é IA.

CLIENTE: ${client.name}
Interesses: ${(client.interests || []).join(', ') || 'não identificado'}
Objeções: ${(client.objections || []).join(', ') || 'nenhuma'}

HISTÓRICO:
${hist}`;
}

export async function POST(req) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { client, procedures, message } = await req.json();

  if (!message?.trim()) return NextResponse.json({ error: 'Empty message' }, { status: 400 });

  try {
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 500,
      system: buildSystemPrompt(client, procedures || []),
      messages: [{ role: 'user', content: `Mensagem do cliente: "${message.trim()}"` }],
    });

    const text = response.content.map(b => b.text || '').join('');
    return NextResponse.json({ response: text });
  } catch (err) {
    console.error('AI error:', err);
    return NextResponse.json({ error: 'AI unavailable' }, { status: 500 });
  }
}
