exports.handler = async () => {
  const out = {
    has_groq_key: !!process.env.GROQ_API_KEY,
    has_supabase_url: !!process.env.SUPABASE_URL,
    has_supabase_secret: !!process.env.SUPABASE_SECRET_KEY,
    model: process.env.GROQ_MODEL || 'openai/gpt-oss-120b'
  };
  try {
    const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + process.env.GROQ_API_KEY
      },
      body: JSON.stringify({
        model: out.model,
        messages: [{ role: 'user', content: 'Say hi in 3 words' }],
        max_completion_tokens: 400,
        reasoning_effort: 'low'
      })
    });
    out.groq_status = r.status;
    const d = await r.json();
    out.groq_error = d.error ? String(d.error.message || '').slice(0, 300) : null;
    out.groq_reply = d.choices && d.choices[0]
      ? String(d.choices[0].message.content || '').slice(0, 100)
      : null;
  } catch (e) {
    out.fetch_error = String(e.message || e).slice(0, 200);
  }
  return {
    statusCode: 200,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(out, null, 2)
  };
};
