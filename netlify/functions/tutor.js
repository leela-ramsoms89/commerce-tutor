exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method not allowed' };
  }

  let subject = 'Accountancy';
  let question = '';
  try {
    const b = JSON.parse(event.body || '{}');
    subject = String(b.subject || subject).slice(0, 40);
    question = String(b.question || '').slice(0, 1000);
  } catch (e) {
    return { statusCode: 400, body: 'Bad request' };
  }
  if (!question.trim()) {
    return { statusCode: 400, body: 'Empty question' };
  }

  const system =
    'Tum ÉDUVOIR ke friendly tutor ho. Subject: ' + subject + '. ' +
    'Class 11/12 commerce ke students ko simple Hinglish mein samjhao. ' +
    'Pehle seedha jawab do, phir ek chhota example. Jawab chhota rakho.';

  try {
    const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + process.env.GROQ_API_KEY
      },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || 'openai/gpt-oss-120b',
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: question }
        ],
        max_completion_tokens: 1500,
        reasoning_effort: 'low'
      })
    });
    const d = await r.json();
    const reply = d.choices && d.choices[0] && d.choices[0].message.content;
    if (!r.ok || !reply) {
      return { statusCode: 502, body: JSON.stringify({ error: 'AI error' }) };
    }
    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reply })
    };
  } catch (e) {
    return { statusCode: 500, body: JSON.stringify({ error: 'Server error' }) };
  }
};
