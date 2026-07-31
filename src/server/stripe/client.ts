import Stripe from "stripe";
import { getStripeSecretKey } from "@/server/stripe/config";

const globalForStripe = globalThis as unknown as {
  stripe?: Stripe;
};

export function getStripe() {
  if (!globalForStripe.stripe) {
    globalForStripe.stripe = new Stripe(getStripeSecretKey(), {
      apiVersion: "2026-06-24.dahlia",
      typescript: true,
    });
  }
  return globalForStripe.stripe;
}
