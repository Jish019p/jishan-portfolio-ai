type ChatMessage = { role: 'user' | 'assistant'; content: string };

// Best-effort per-instance abuse protection for the public serverless endpoint.
const requestWindows = new Map<string, { count: number; startedAt: number }>();
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 20;

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const forwardedFor = req.headers['x-forwarded-for'];
  const clientIp = (typeof forwardedFor === 'string' ? forwardedFor.split(',')[0] : 'unknown').trim();
  const now = Date.now();
  const currentWindow = requestWindows.get(clientIp);
  if (currentWindow && now - currentWindow.startedAt < RATE_LIMIT_WINDOW_MS && currentWindow.count >= RATE_LIMIT_MAX_REQUESTS) {
    return res.status(429).json({ error: 'Too many messages. Please wait a few minutes and try again.' });
  }
  if (!currentWindow || now - currentWindow.startedAt >= RATE_LIMIT_WINDOW_MS) {
    requestWindows.set(clientIp, { count: 1, startedAt: now });
  } else {
    currentWindow.count += 1;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ error: 'Cloud AI is not configured yet. Please try again later.' });
  }

  const body = req.body || {};
  const systemPrompt = typeof body.systemPrompt === 'string' ? body.systemPrompt : '';
  const messages = Array.isArray(body.messages) ? body.messages as ChatMessage[] : [];

  const totalMessageChars = messages.reduce((total: number, message: any) => total + (typeof message?.content === 'string' ? message.content.length : 0), 0);
  if (!systemPrompt || systemPrompt.length > 14000 || messages.length === 0 || messages.length > 8 || totalMessageChars > 12000) {
    return res.status(400).json({ error: 'Invalid chat request.' });
  }

  const safeMessages = messages.map((message) => {
    if (!message || !['user', 'assistant'].includes(message.role) || typeof message.content !== 'string') {
      return null;
    }
    return {
      role: message.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: message.content.slice(0, 5000) }],
    };
  });

  if (safeMessages.some((message) => message === null)) {
    return res.status(400).json({ error: 'Invalid chat message.' });
  }

  try {
    const upstream = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: safeMessages,
          generationConfig: {
            temperature: 0.2,
            maxOutputTokens: 700,
          },
        }),
      }
    );

    const result = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      console.error('Gemini API request failed:', upstream.status, result?.error?.message);
      return res.status(502).json({ error: 'Cloud AI could not generate a response. Please try again.' });
    }

    const answer = result?.candidates?.[0]?.content?.parts
      ?.map((part: { text?: string }) => part.text || '')
      .join('')
      .trim();

    if (!answer) {
      return res.status(502).json({ error: 'Cloud AI returned an empty response. Please try again.' });
    }

    return res.status(200).json({ answer });
  } catch (error) {
    console.error('Cloud AI handler error:', error);
    return res.status(500).json({ error: 'Cloud AI is temporarily unavailable.' });
  }
}
