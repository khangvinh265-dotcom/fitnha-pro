/* Cloudflare Worker — Cầu nối bảo mật giữa KKP Fitness (GitHub Pages) và Google Gemini API (Miễn phí)
 * Biến môi trường cần tạo trên Cloudflare Worker (Type: Secret):
 *   Key: GEMINI_API_KEY
 *   Value: <API key miễn phí lấy tại https://aistudio.google.com/api-keys>
 */

const ALLOWED_ORIGINS = [
  'https://khangvinh265-dotcom.github.io',
  'http://localhost:8765',
  'http://127.0.0.1:8765'
];

function corsHeaders(origin) {
  const allow = ALLOWED_ORIGINS.includes(origin) ? origin : '*';
  return {
    'Access-Control-Allow-Origin': allow,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400'
  };
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const headers = { ...corsHeaders(origin), 'Content-Type': 'application/json; charset=utf-8' };

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers });
    }
    if (request.method !== 'POST') {
      return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405, headers });
    }
    if (!env.GEMINI_API_KEY) {
      return new Response(JSON.stringify({ error: 'Thiếu Secret GEMINI_API_KEY trên Cloudflare Worker' }), { status: 500, headers });
    }

    try {
      const body = await request.json();
      const messages = Array.isArray(body.messages) ? body.messages.slice(-10) : [];
      if (!messages.length) {
        return new Response(JSON.stringify({ error: 'Thiếu nội dung messages' }), { status: 400, headers });
      }

      const sysMsg = messages.find(m => m.role === 'system')?.content || '';
      const contents = messages
        .filter(m => m.role !== 'system')
        .map(m => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: String(m.content || '') }]
        }));

      const payload = {
        contents,
        generationConfig: { temperature: 0.6, maxOutputTokens: 700 }
      };
      if (sysMsg) payload.systemInstruction = { parts: [{ text: sysMsg }] };

      const upstream = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(env.GEMINI_API_KEY)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        }
      );

      const data = await upstream.json();
      if (!upstream.ok) {
        return new Response(JSON.stringify({ error: data?.error?.message || 'Gemini API lỗi' }), { status: upstream.status, headers });
      }
      const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      return new Response(JSON.stringify({ reply }), { status: 200, headers });
    } catch (err) {
      return new Response(JSON.stringify({ error: 'Lỗi kết nối Worker: ' + err.message }), { status: 500, headers });
    }
  }
};
