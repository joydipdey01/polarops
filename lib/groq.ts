const BASE = 'https://api.groq.com/openai/v1';

export type ChatMsg = { role: 'system' | 'user' | 'assistant'; content: string };

export const groqConfigured = () => Boolean(process.env.GROQ_API_KEY?.trim());

export async function groqChat(messages: ChatMsg[], opts: { maxTokens?: number; temperature?: number } = {}): Promise<string> {
  const key = process.env.GROQ_API_KEY?.trim();
  if (!key) throw new Error('GROQ_API_KEY missing');

  const model = (process.env.GROQ_MODEL || 'llama-3.3-70b-versatile').trim();
  const isReasoning = model.includes('gpt-oss');

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 25000);
  try {
    const res = await fetch(`${BASE}/chat/completions`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        messages,
        temperature: opts.temperature ?? 0.4,
        ...(isReasoning
          ? { max_completion_tokens: Math.max(opts.maxTokens ?? 700, 1500), reasoning_effort: 'low' }
          : { max_tokens: opts.maxTokens ?? 700 }),
      }),
      signal: ctrl.signal,
    });
    if (!res.ok) {
      const body = await res.text().catch(() => '');
      throw new Error(`Groq ${res.status}: ${body.slice(0, 300)}`);
    }
    const json = await res.json();
    const text = json?.choices?.[0]?.message?.content;
    if (typeof text !== 'string' || !text.trim()) throw new Error('Empty response');
    return text.trim();
  } finally {
    clearTimeout(timer);
  }
}

export async function groqTranscribe(file: File, language: string): Promise<string> {
  const key = process.env.GROQ_API_KEY?.trim();
  if (!key) throw new Error('GROQ_API_KEY missing');
  const fd = new FormData();
  fd.append('file', file, file.name || 'voice.webm');
  fd.append('model', process.env.GROQ_STT_MODEL || 'whisper-large-v3-turbo');
  fd.append('language', language);
  fd.append('response_format', 'json');
  fd.append('temperature', '0');
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 25000);
  try {
    const res = await fetch(`${BASE}/audio/transcriptions`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}` },
      body: fd,
      signal: ctrl.signal,
    });
    if (!res.ok) {
      const body = await res.text().catch(() => '');
      throw new Error(`Groq STT ${res.status}: ${body.slice(0, 300)}`);
    }
    const json = await res.json();
    return String(json?.text ?? '').trim();
  } finally {
    clearTimeout(timer);
  }
}
