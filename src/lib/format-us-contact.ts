/** US phone / ZIP / address-number formatters and input masks (client-safe). */

export const US_ZIP_REGEX = /^\d{5}(-\d{4})?$/;
export const US_PHONE_REGEX =
  /^(\+1[-.\s]?)?(\(?[0-9]{3}\)?[-.\s]?)[0-9]{3}[-.\s]?[0-9]{4}$/;
export const US_EXTERIOR_NUMBER_REGEX = /^[0-9A-Za-z#\-/\s]+$/;
export const US_INTERIOR_NUMBER_REGEX = /^[0-9A-Za-z#\-/\s]*$/;

export function normalizeUsPhoneDigits(value: string) {
  let digits = value.replace(/\D/g, "");
  const hasUsCountryCode =
    (digits.length === 11 && digits.startsWith("1")) || value.trim().startsWith("+1");
  if (hasUsCountryCode && digits.startsWith("1")) {
    digits = digits.slice(1);
  }
  return digits.slice(0, 10);
}

function formatUsPhoneFromDigits(digits: string) {
  if (!digits) return "";
  if (digits.length <= 3) return `+1 (${digits}`;
  if (digits.length <= 6) return `+1 (${digits.slice(0, 3)}) ${digits.slice(3)}`;
  return `+1 (${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
}

export function formatUsPhoneForDisplay(value?: string | null) {
  const digits = normalizeUsPhoneDigits(value ?? "");
  if (!digits) {
    return "";
  }
  return formatUsPhoneFromDigits(digits);
}

export function formatUsPhoneInput(value: string) {
  return formatUsPhoneFromDigits(normalizeUsPhoneDigits(value));
}

export function formatUsZipInput(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 9);
  if (digits.length <= 5) return digits;
  return `${digits.slice(0, 5)}-${digits.slice(5)}`;
}

export function formatUsExteriorNumberInput(value: string) {
  return value.replace(/[^0-9A-Za-z#\-/\s]/g, "").slice(0, 20);
}

export function formatUsInteriorNumberInput(value: string) {
  return value.replace(/[^0-9A-Za-z#\-/\s]/g, "").slice(0, 20);
}
