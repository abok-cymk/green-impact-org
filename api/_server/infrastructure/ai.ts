/**
 * Reuses the chat widget's settings: CHAT_API_KEY, CHAT_API_URL, CHAT_MODEL.
 * CHAT_API_URL may be either
 *  - Gemini native: the models base (".../v1beta/models") or a full ".../models/<m>:generateContent" URL, or
 *  - OpenAI-compatible: a URL ending in "/chat/completions".
 */
function cfg() {
  return {
    key: process.env.CHAT_API_KEY ?? '',
    url: (process.env.CHAT_API_URL ?? 'https://generativelanguage.googleapis.com/v1beta/models').replace(/\/+$/, ''),
    model: process.env.CHAT_MODEL ?? 'gemini-3.5-flash-lite',
  };
}

export type GenerationCall = { system: string; user: string; shape: string; schema: object; temperature: number; timeoutMs: number };

/** Returns the parsed JSON the model produced, or null on any failure. Failures are logged, never thrown. */
export async function generate(c: GenerationCall): Promise<Record<string, unknown> | null> {
  const { key, url, model } = cfg();
  const openai = url.endsWith('/chat/completions');
  const system = `${c.system}\n\nRespond with a single JSON object only, no markdown, shaped like: ${c.shape}`;
  try {
    let endpoint: string;
    let headers: Record<string, string>;
    let body: Record<string, unknown>;
    if (openai) {
      endpoint = url;
      headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` };
      body = {
        model,
        temperature: c.temperature,
        response_format: { type: 'json_object' },
        messages: [{ role: 'system', content: system }, { role: 'user', content: c.user }],
      };
    } else {
      endpoint = url.includes(':generateContent') ? url : `${url}/${model}:generateContent`;
      headers = { 'Content-Type': 'application/json', 'x-goog-api-key': key };
      body = {
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: 'user', parts: [{ text: c.user }] }],
        generationConfig: {
          responseMimeType: 'application/json',
          responseSchema: c.schema,
          temperature: c.temperature,
          // 2.5 Flash can skip "thinking": faster and cheaper. Other models keep their defaults.
          ...(/^gemini-2\.5-flash/.test(model) ? { thinkingConfig: { thinkingBudget: 0 } } : {}),
        },
      };
    }

    const r = await fetch(endpoint, { method: 'POST', headers, body: JSON.stringify(body), signal: AbortSignal.timeout(c.timeoutMs) });
    if (!r.ok) {
      console.error('LLM call failed', r.status, (await r.text()).slice(0, 300));
      return null;
    }
    const data = (await r.json()) as {
      choices?: { message?: { content?: unknown } }[];
      candidates?: { content?: { parts?: { thought?: boolean; text?: unknown }[] } }[];
    };
    const text: unknown = openai
      ? data?.choices?.[0]?.message?.content
      : (data?.candidates?.[0]?.content?.parts ?? [])
          .filter((p: { thought?: boolean; text?: unknown }) => !p.thought && typeof p.text === 'string')
          .map((p) => String(p.text))
          .join('');
    if (typeof text !== 'string' || !text.trim()) return null;
    const parsed: unknown = JSON.parse(text.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, ''));
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : null;
  } catch (e) {
    console.error('LLM call error', e instanceof Error ? e.message : e);
    return null;
  }
}


