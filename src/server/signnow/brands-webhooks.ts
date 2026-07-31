import { getSignNowAccessToken } from "@/server/signnow/auth";
import { getSignNowConfig } from "@/server/signnow/config";
import {
  errorMessage,
  parseJsonSafe,
  signNowCaches,
  type SignNowBrandListItem,
} from "@/server/signnow/shared";

const NO_WELCOME_BRAND_TITLE = "NextSpan Portal";

function brandListId(brand: SignNowBrandListItem) {
  return brand.unique_id?.trim() || brand.id?.trim() || null;
}

async function listSignNowBrands() {
  const accessToken = await getSignNowAccessToken();
  const { apiBaseUrl } = getSignNowConfig();

  const response = await fetch(`${apiBaseUrl}/v2/brands`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/json",
    },
  });

  const payload = (await parseJsonSafe(response)) as
    | { data?: SignNowBrandListItem[] }
    | SignNowBrandListItem[]
    | null;

  if (!response.ok) {
    throw new Error(errorMessage(payload, "Failed to list SignNow brands"));
  }

  return Array.isArray(payload)
    ? payload
    : Array.isArray(payload?.data)
      ? payload.data
      : [];
}

async function createSignNowBrand(title: string) {
  const accessToken = await getSignNowAccessToken();
  const { apiBaseUrl } = getSignNowConfig();

  const response = await fetch(`${apiBaseUrl}/v2/brands`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ title }),
  });

  const payload = (await parseJsonSafe(response)) as
    | { id?: string; unique_id?: string; data?: { id?: string; unique_id?: string } }
    | null;

  if (!response.ok) {
    throw new Error(errorMessage(payload, "Failed to create SignNow brand"));
  }

  const id =
    payload?.id?.trim() ||
    payload?.unique_id?.trim() ||
    payload?.data?.id?.trim() ||
    payload?.data?.unique_id?.trim() ||
    null;

  if (!id) {
    throw new Error("SignNow did not return a brand id");
  }

  return id;
}

/** Hide the signer "Hi, … / Get Started" welcome modal via brand general resource. */
async function hideSignNowWelcomeMessage(brandId: string) {
  const accessToken = await getSignNowAccessToken();
  const { apiBaseUrl } = getSignNowConfig();

  const response = await fetch(`${apiBaseUrl}/v2/brands/${brandId}/resources/general`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      "welcome-message": {
        visibility: false,
      },
    }),
  });

  if (!response.ok) {
    const payload = await parseJsonSafe(response);
    throw new Error(
      errorMessage(payload, "Failed to hide SignNow welcome message branding"),
    );
  }
}

/** Show the blue "Start Filling" / required-fields footer via brand editor resource. */
async function showSignNowCompleteFooter(brandId: string) {
  const accessToken = await getSignNowAccessToken();
  const { apiBaseUrl } = getSignNowConfig();

  const response = await fetch(`${apiBaseUrl}/v2/brands/${brandId}/resources/editor`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      "complete-footer": {
        visibility: true,
      },
    }),
  });

  if (!response.ok) {
    const payload = await parseJsonSafe(response);
    throw new Error(
      errorMessage(payload, "Failed to enable SignNow Start Filling footer branding"),
    );
  }
}

export async function assignSignNowBrandToDocument(documentId: string, brandId: string) {
  const accessToken = await getSignNowAccessToken();
  const { apiBaseUrl } = getSignNowConfig();

  const response = await fetch(`${apiBaseUrl}/v2/documents/${documentId}/brand`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ brand_id: brandId }),
  });

  if (!response.ok) {
    const payload = await parseJsonSafe(response);
    throw new Error(errorMessage(payload, "Failed to assign SignNow brand to document"));
  }
}

/**
 * Ensure a brand exists with welcome modal hidden and Start Filling footer shown.
 * Prefer SIGNNOW_BRAND_ID; otherwise create/reuse "NextSpan Portal".
 * Result is cached in-process so Order only pays list/create/brand setup once per cold start.
 */
export async function ensureSignNowNoWelcomeBrand() {
  if (signNowCaches.noWelcomeBrandId) return signNowCaches.noWelcomeBrandId;

  const { brandId: configuredBrandId } = getSignNowConfig();
  let brandId = configuredBrandId;

  if (!brandId) {
    const brands = await listSignNowBrands();
    const existing = brands.find(
      (brand) =>
        brand.owner_type !== "common" &&
        brand.title?.trim() === NO_WELCOME_BRAND_TITLE &&
        brandListId(brand),
    );
    brandId = existing ? brandListId(existing) : await createSignNowBrand(NO_WELCOME_BRAND_TITLE);
  }

  if (!brandId) {
    throw new Error("Failed to resolve SignNow brand for welcome modal branding");
  }

  await hideSignNowWelcomeMessage(brandId);
  await showSignNowCompleteFooter(brandId);
  signNowCaches.noWelcomeBrandId = brandId;
  return brandId;
}

/** Register document.complete webhook when APP_BASE_URL is a public HTTPS URL. */
export async function ensureSignNowCompletionWebhook() {
  if (signNowCaches.webhookEnsured) return;

  const { appBaseUrl } = getSignNowConfig();
  if (!appBaseUrl || !/^https:\/\//i.test(appBaseUrl)) {
    return;
  }

  const callbackUrl = `${appBaseUrl}/api/webhooks/signnow`;
  const accessToken = await getSignNowAccessToken();
  const { apiBaseUrl } = getSignNowConfig();

  try {
    const listResponse = await fetch(`${apiBaseUrl}/api/v2/events`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: "application/json",
      },
    });
    const listPayload = (await parseJsonSafe(listResponse)) as
      | { data?: Array<{ event?: string; attributes?: { callback?: string } }> }
      | null;

    const existing = listPayload?.data?.some(
      (item) =>
        item.event === "document.complete" &&
        item.attributes?.callback === callbackUrl,
    );

    if (!existing) {
      const createResponse = await fetch(`${apiBaseUrl}/api/v2/events`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          event: "document.complete",
          action: "callback",
          attributes: {
            callback: callbackUrl,
          },
        }),
      });

      if (!createResponse.ok) {
        const payload = await parseJsonSafe(createResponse);
        console.warn(
          "[signnow] webhook registration skipped:",
          errorMessage(payload, `HTTP ${createResponse.status}`),
        );
        return;
      }
    }

    signNowCaches.webhookEnsured = true;
  } catch (error) {
    console.warn(
      "[signnow] webhook registration failed:",
      error instanceof Error ? error.message : error,
    );
  }
}
