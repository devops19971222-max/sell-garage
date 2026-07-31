"use client";

import { AdminCard } from "@/components/admin/admin-card";

type DerivedRule = {
  label: string;
  fullSemi: string;
  tSpan: string;
};

export function MaterialRulesDerivedSection({ rules }: { rules: DerivedRule[] }) {
  return (
    <AdminCard padding="lg" variant="glass" className="material-rules-section">
      <div className="material-derived-rules-header">
        <div>
          <p className="material-derived-rules-eyebrow">Structure pipeline</p>
          <h3 className="material-derived-rules-title">Derived quantity rules</h3>
          <p className="material-derived-rules-copy">
            Parking and structure formulas run first. These totals feed the component rules below.
          </p>
        </div>
        <div className="material-derived-rules-key" aria-label="Formula color key">
          <span className="material-derived-rules-key-label">Compared by</span>
          <div className="material-derived-rules-key-items">
            <span className="material-derived-rules-key-item is-full">
              <span className="material-derived-rules-key-swatch" aria-hidden />
              Full / Semi
            </span>
            <span className="material-derived-rules-key-item is-tspan">
              <span className="material-derived-rules-key-swatch" aria-hidden />
              T-span
            </span>
          </div>
        </div>
      </div>

      <ol className="material-derived-rules-list">
        {rules.map((rule, index) => (
          <li key={rule.label} className="material-derived-rule">
            <div className="material-derived-rule-rail" aria-hidden>
              <div className="material-derived-rule-index">
                {String(index + 1).padStart(2, "0")}
              </div>
              {index < rules.length - 1 ? (
                <div className="material-derived-rule-connector" />
              ) : null}
            </div>
            <div className="material-derived-rule-body">
              <h4 className="material-derived-rule-label">{rule.label}</h4>
              <div className="material-derived-rule-formulas">
                <div className="material-derived-formula is-full">
                  <span className="material-derived-formula-tag">Full / Semi</span>
                  <code className="material-derived-formula-code">{rule.fullSemi}</code>
                </div>
                <div className="material-derived-formula is-tspan">
                  <span className="material-derived-formula-tag">T-span</span>
                  <code className="material-derived-formula-code">{rule.tSpan}</code>
                </div>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </AdminCard>
  );
}
