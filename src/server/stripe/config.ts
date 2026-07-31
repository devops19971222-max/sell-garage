function required(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`${name} is not configured`);
  }
  return value;
}

export function getStripeSecretKey() {
  return required("STRIPE_SECRET_KEY");
}

export function getStripePublishableKey() {
  return (
    process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY?.trim() ||
    process.env.STRIPE_PUBLISHABLE_KEY?.trim() ||
    ""
  );
}

export function getStripeWebhookSecret() {
  return process.env.STRIPE_WEBHOOK_SECRET?.trim() || "";
}

export type BankTransferDetails = {
  bankName: string;
  accountName: string;
  routingNumber: string;
  accountNumber: string;
};

export type WireInstructions = {
  ach: BankTransferDetails;
  wire: BankTransferDetails;
  swiftCode: string;
  memoHint: string;
};

function envOr(name: string, fallback: string): string {
  return process.env[name]?.trim() || fallback;
}

export function getWireInstructions(): WireInstructions {
  return {
    ach: {
      bankName: envOr("NEXTSPAN_ACH_BANK_NAME", "Bank of America"),
      accountName: envOr("NEXTSPAN_ACH_ACCOUNT_NAME", "NextSpan Structures, LLC"),
      routingNumber: envOr("NEXTSPAN_ACH_ROUTING_NUMBER", "121000358"),
      accountNumber: envOr("NEXTSPAN_ACH_ACCOUNT_NUMBER", "325216539082"),
    },
    wire: {
      bankName: envOr("NEXTSPAN_WIRE_BANK_NAME", "Bank of America"),
      accountName: envOr("NEXTSPAN_WIRE_ACCOUNT_NAME", "NextSpan Structures, LLC"),
      routingNumber: envOr("NEXTSPAN_WIRE_ROUTING_NUMBER", "026009593"),
      accountNumber: envOr("NEXTSPAN_WIRE_ACCOUNT_NUMBER", "325216539082"),
    },
    swiftCode: process.env.NEXTSPAN_WIRE_SWIFT?.trim() || "",
    memoHint:
      process.env.NEXTSPAN_WIRE_MEMO_HINT?.trim() ||
      "Include your quote reference in the payment memo",
  };
}
