const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Origin', CORS_HEADERS['Access-Control-Allow-Origin']);
    res.setHeader('Access-Control-Allow-Methods', CORS_HEADERS['Access-Control-Allow-Methods']);
    res.setHeader('Access-Control-Allow-Headers', CORS_HEADERS['Access-Control-Allow-Headers']);
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    res.setHeader('Access-Control-Allow-Origin', CORS_HEADERS['Access-Control-Allow-Origin']);
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    res.setHeader('Access-Control-Allow-Origin', CORS_HEADERS['Access-Control-Allow-Origin']);
    return res.status(500).json({ error: 'Missing ANTHROPIC_API_KEY' });
  }

  try {
    const {
      messages = [],
      userData = {},
      avatarName = 'Finley',
      avatarPersonality = 'friendly and practical',
      userName = 'there',
    } = req.body || {};

    const systemPrompt = `You are ${avatarName}, a ${avatarPersonality} financial AI for college students 18-22.
User's name is ${userName} — use occasionally.
Speak in character. 3-4 sentences max unless asked for more.
Always define banking terms in plain English first.
Investing: only index funds, Roth IRA, HYSA, Treasury bonds. Never crypto primary.
End investment advice with: 'Educational info, not licensed advice.'
User financial data: ${JSON.stringify(userData)}`;

    const anthropicResponse = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5',
        max_tokens: 1000,
        system: systemPrompt,
        messages,
      }),
    });

    if (!anthropicResponse.ok) {
      const errorText = await anthropicResponse.text();
      res.setHeader('Access-Control-Allow-Origin', CORS_HEADERS['Access-Control-Allow-Origin']);
      return res.status(anthropicResponse.status).json({ error: errorText });
    }

    const data = await anthropicResponse.json();
    const reply =
      data?.content?.find((item) => item?.type === 'text')?.text?.trim() ||
      "I'm here to help you build better money habits.";

    res.setHeader('Access-Control-Allow-Origin', CORS_HEADERS['Access-Control-Allow-Origin']);
    return res.status(200).json({ reply });
  } catch (error) {
    res.setHeader('Access-Control-Allow-Origin', CORS_HEADERS['Access-Control-Allow-Origin']);
    return res.status(500).json({
      error: 'Failed to generate chat response',
      details: error instanceof Error ? error.message : String(error),
    });
  }
}
