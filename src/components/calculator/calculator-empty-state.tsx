export function CalculatorEmptyState({
  icon = "◈",
  title = "Ready to calculate",
  description,
  steps,
}: {
  icon?: string;
  title?: string;
  description: string;
  steps?: string[];
}) {
  return (
    <div className="calculator-empty-state">
      <div
        className="calculator-empty-state-visual"
        style={{ backgroundImage: "url(/images/carport-modern.png)" }}
        aria-hidden
      />
      <div className="calculator-empty-state-content">
        <span className="calculator-empty-state-icon" aria-hidden>
          {icon}
        </span>
        <h2 className="calculator-empty-state-title">{title}</h2>
        <p className="calculator-empty-state-description">{description}</p>
        {steps?.length ? (
          <ol className="calculator-empty-state-steps">
            {steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        ) : null}
      </div>
    </div>
  );
}
