export function PaymentFormSkeleton() {
  return (
    <div className="portal-payment-skeleton" aria-hidden="true">
      <div className="portal-skeleton-bar h-10 w-full" />
      <div className="portal-skeleton-bar h-10 w-full" />
      <div className="portal-skeleton-bar h-10 w-3/4" />
      <div className="portal-skeleton-bar mt-2 h-12 w-full" />
    </div>
  );
}
