const REGISTER_BENEFITS = [
  "Register for free – no cost to get a live quote",
  "Easy to use and configure your carport",
  "Manage your orders and contracts",
  "Access payment options and financing alternatives",
  "Ready to be delivered solar and non-solar carports",
] as const;

export function PortalRegisterBenefits() {
  return (
    <div className="portal-auth-benefits-card">
      <span className="portal-auth-benefits-eyebrow">NextSpan</span>
      <h2 className="portal-auth-benefits-title">
        Register with NextSpan to get your live quote, plan deliveries, manage orders and more.
      </h2>
      <ul className="portal-auth-benefits-list">
        {REGISTER_BENEFITS.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}
