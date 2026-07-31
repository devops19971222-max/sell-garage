export type PortalDepositState = "none" | "checking" | "paid";

type PaymentLike = {
  status: string;
  method: string | null;
};

export function resolvePortalDepositState(
  payments: PaymentLike[] | undefined | null,
): PortalDepositState {
  if (!payments?.length) return "none";
  if (payments.some((payment) => payment.status === "SUCCEEDED")) return "paid";
  if (payments.some((payment) => payment.status === "PROCESSING")) {
    return "checking";
  }
  return "none";
}
