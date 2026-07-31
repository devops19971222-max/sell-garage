import { getSignNowConfig } from "@/server/signnow/config";
import {
  errorMessage,
  parseJsonSafe,
  signNowCaches,
} from "@/server/signnow/shared";

export async function getSignNowAccessToken() {
  const now = Date.now();
  if (signNowCaches.tokenCache && signNowCaches.tokenCache.expiresAtMs > now + 60_000) {
    return signNowCaches.tokenCache.accessToken;
  }

  const { apiBaseUrl, basicAuthToken, username, password } = getSignNowConfig();
  const body = new URLSearchParams({
    grant_type: "password",
    username,
    password,
    scope: "*",
  });

  const response = await fetch(`${apiBaseUrl}/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${basicAuthToken}`,
      "Content-Type": "application/x-www-form-urlencoded",
      Accept: "application/json",
    },
    body,
  });

  const payload = (await parseJsonSafe(response)) as {
    access_token?: string;
    expires_in?: number;
  } | null;

  if (!response.ok || !payload?.access_token) {
    throw new Error(errorMessage(payload, "Failed to authenticate with SignNow"));
  }

  const expiresInSec = Number(payload.expires_in ?? 3600);
  signNowCaches.tokenCache = {
    accessToken: payload.access_token,
    expiresAtMs: now + expiresInSec * 1000,
  };

  return signNowCaches.tokenCache.accessToken;
}
