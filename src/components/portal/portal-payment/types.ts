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

export type PaymentSummaryProps = {
  status: string;
  method: string | null;
  amountUsd: number;
  paidAt: string | null;
};

export type PaymentTab = "stripe" | "instructions";

export type PortalPaymentFormProps = {
  quoteId: string;
  quoteReference: string;
  amountUsd: number;
  sellingPriceUsd: number;
  wireInstructions: WireInstructions;
  alreadyPaid: boolean;
  /** Stripe ACH or manual bank transfer waiting to clear. */
  paymentProcessing: boolean;
  paymentSummary: PaymentSummaryProps | null;
};
