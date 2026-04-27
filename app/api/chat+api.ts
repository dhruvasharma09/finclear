import { type ExpoResponse, ExpoResponseBuilder } from 'expo-router/server';

type ChatBody = {
  messages?: { role: 'user' | 'assistant'; content: string }[];
  userData?: Record<string, unknown>;
  avatarName?: string;
  avatarPersonality?: string;
  userName?: string;
  message?: string;
};

export async function POST(request: Request): Promise<ExpoResponse> {
  let body: ChatBody = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const explicitUrl = process.env.VERCEL_CHAT_API_URL;
  const vercelUrl = process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}/api/chat` : undefined;
  const targetUrl = explicitUrl || vercelUrl;

  if (!targetUrl) {
    return ExpoResponseBuilder.json({
      reply: "Chat backend isn't configured yet. Set VERCEL_CHAT_API_URL to your deployed /api/chat URL.",
    });
  }

  const messages =
    body.messages && body.messages.length > 0
      ? body.messages
      : body.message
        ? [{ role: 'user' as const, content: body.message }]
        : [];

  const payload = {
    messages,
    userData: body.userData ?? {},
    avatarName: body.avatarName ?? 'Finley',
    avatarPersonality: body.avatarPersonality ?? 'friendly and practical',
    userName: body.userName ?? 'there',
  };

  try {
    const response = await fetch(targetUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorText = await response.text();
      return ExpoResponseBuilder.json({
        reply: `I hit a temporary issue reaching chat (${response.status}). Please try again.`,
        error: errorText,
      });
    }

    const data = await response.json();
    return ExpoResponseBuilder.json({
      reply: data?.reply ?? "I'm here to help you with your finances.",
    });
  } catch {
    return ExpoResponseBuilder.json({
      reply: 'Unable to reach the chat backend right now. Please try again shortly.',
    });
  }
}
