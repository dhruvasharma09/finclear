import { type ExpoResponse, ExpoResponseBuilder } from 'expo-router/server';

const PLAID_DOCS_URL = 'https://plaid.com/docs/link/';

function resolvePlaidUrl(): string | undefined {
  const explicitUrl = process.env.VERCEL_PLAID_LINK_API_URL;
  if (explicitUrl) return explicitUrl;
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}/api/plaid-link`;
  return undefined;
}

export async function POST(): Promise<ExpoResponse> {
  const targetUrl = resolvePlaidUrl();

  if (!targetUrl) {
    return ExpoResponseBuilder.json({
      error: 'Plaid backend is not configured. Set VERCEL_PLAID_LINK_API_URL.',
      docs_url: PLAID_DOCS_URL,
    });
  }

  try {
    const response = await fetch(targetUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });

    if (!response.ok) {
      const errorText = await response.text();
      return ExpoResponseBuilder.json({
        error: `Plaid backend request failed (${response.status})`,
        details: errorText,
        docs_url: PLAID_DOCS_URL,
      });
    }

    const data = await response.json();
    return ExpoResponseBuilder.json({
      link_token: data?.link_token ?? null,
    });
  } catch {
    return ExpoResponseBuilder.json({
      error: 'Unable to reach Plaid backend right now.',
      docs_url: PLAID_DOCS_URL,
    });
  }
}

export async function GET(): Promise<ExpoResponse> {
  return ExpoResponseBuilder.json({
    docs_url: PLAID_DOCS_URL,
    message: 'Use POST to fetch a Plaid link_token.',
  });
}
