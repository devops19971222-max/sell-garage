export function formatPaymentMethod(method: string | null) {
  switch (method) {
    case "CARD":
      return "Card";
    case "ACH":
      return "ACH debit";
    case "WIRE":
      return "Wire transfer";
    case "MANUAL_ACH":
      return "ACH transfer";
    default:
      return "Payment";
  }
}

export function formatPaidAt(iso: string | null) {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}
