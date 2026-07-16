import Groq from 'groq-sdk';

// Lazily create the client on first use — ensures .env is loaded first.
let client = null;
function getGroq() {
  if (!client) {
    client = new Groq({ apiKey: process.env.GROQ_API_KEY });
  }
  return client;
}

/**
 * Shared helper: send a system prompt + user content to Groq and get back
 * parsed JSON. Every AI feature reuses this — only the systemPrompt and the
 * user content change per feature.
 *
 * Returns { ok: true, data } or { ok: false, error }.
 */
export async function askGroqJson({ systemPrompt, userContent, maxChars = 12000 }) {
  try {
    const completion = await getGroq().chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      temperature: 0.3,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: String(userContent).slice(0, maxChars) },
      ],
    });

    const raw = completion.choices[0]?.message?.content || '{}';
    return { ok: true, data: JSON.parse(raw) };
  } catch (err) {
    console.error('Groq error:', err.message);
    // A parse error or an API error both land here.
    return { ok: false, error: 'The AI request failed. Please try again.' };
  }
}
