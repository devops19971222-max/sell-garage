function trimmedText(value?: string | null) {
  const trimmed = value?.trim();
  return trimmed || undefined;
}

export function textOrUndefined(value?: string | null) {
  return trimmedText(value);
}

export function textOrNull(value?: string | null) {
  return trimmedText(value) ?? null;
}
