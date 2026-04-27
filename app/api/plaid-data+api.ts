import { type ExpoResponse, ExpoResponseBuilder } from 'expo-router/server';

function resolvePlaidDataUrl(): string | undefined {
  const explicitUrl = process.env.VERCEL_PLAID_DATA_API_URL;
  if (explicitUrl) return explicitUrl;
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}/api/plaid-data`;
  return undefined;
}

export async function GET(): Promise<ExpoResponse> {
  const targetUrl = resolvePlaidDataUrl();

  if (!targetUrl) {
    return ExpoResponseBuilder.json({
      error: 'Plaid data backend is not configured. Set VERCEL_PLAID_DATA_API_URL.',
      userData: null,
    });
  }

  try {
    const response = await fetch(targetUrl, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    });

    if (!response.ok) {
      const errorText = await response.text();
      return ExpoResponseBuilder.json({
        error: `Plaid data backend request failed (${response.status})`,
        details: errorText,
        userData: null,
      });
    }

    const data = await response.json();
    return ExpoResponseBuilder.json({
      userData: data?.userData ?? null,
    });
  } catch {
    return ExpoResponseBuilder.json({
      error: 'Unable to reach Plaid data backend right now.',
      userData: null,
    });
  }
}
