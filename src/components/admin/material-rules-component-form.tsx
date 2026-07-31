"use client";

import { AdminCard } from "@/components/admin/admin-card";
import type { QuantityRuleRow } from "@/components/admin/material-rules-editor-types";
import { Button } from "@/components/ui/button";
import { formatMaterialQuantityRule } from "@/constants/material-global-quantity-rules";
import { cn } from "@/lib/utils";

export function MaterialRulesComponentForm({
  rules,
  availableComponents,
  perComponentOptions,
  message,
  saving,
  onAddRule,
  onRemoveRule,
  onUpdateRule,
  onSubmit,
}: {
  rules: QuantityRuleRow[];
  availableComponents: string[];
  perComponentOptions: string[];
  message: string | null;
  saving: boolean;
  onAddRule: () => void;
  onRemoveRule: (index: number) => void;
  onUpdateRule: (index: number, patch: Partial<QuantityRuleRow>) => void;
  onSubmit: (event: React.FormEvent) => void;
}) {
  return (
    <AdminCard padding="lg" variant="glass" className="material-rules-section">
      <form onSubmit={onSubmit} className="material-rules-form">
        <div className="material-rules-section-header material-rules-section-header--row">
          <div>
            <p className="material-derived-rules-eyebrow">Component multipliers</p>
            <h3 className="material-derived-rules-title">Global component quantity rules</h3>
            <p className="material-derived-rules-copy">
              Applies to all products and structures. BOM still controls which components appear
              per product / structure.
            </p>
          </div>
          <div className="material-component-rules-actions">
            <span className="material-component-rules-count">
              {rules.length} rule{rules.length === 1 ? "" : "s"}
            </span>
            <Button
              type="button"
              className="rounded-xl"
              disabled={availableComponents.length === 0}
              onClick={onAddRule}
            >
              Add rule
            </Button>
          </div>
        </div>

        <div className="material-component-rules-list">
          {rules.length === 0 ? (
            <div className="material-component-rules-empty">
              <p>No component rules yet.</p>
              <span>Add a rule to multiply a component by a derived total.</span>
            </div>
          ) : null}
          {rules.map((rule, index) => (
            <div key={`${rule.component}-${index}`} className="material-component-rule">
              <div className="material-component-rule-index" aria-hidden>
                {String(index + 1).padStart(2, "0")}
              </div>

              <div className="material-component-rule-main">
                <div className="material-component-rule-fields">
                  <label className="material-rules-field material-rules-field--qty">
                    <span className="admin-label">Qty</span>
                    <input
                      type="number"
                      min={0}
                      step="any"
                      value={rule.quantity}
                      onChange={(event) =>
                        onUpdateRule(index, { quantity: Number(event.target.value) })
                      }
                      className="admin-input"
                    />
                  </label>

                  <label className="material-rules-field material-rules-field--grow">
                    <span className="admin-label">Component</span>
                    <select
                      value={rule.component}
                      onChange={(event) =>
                        onUpdateRule(index, { component: event.target.value })
                      }
                      className="admin-input"
                    >
                      {[rule.component, ...availableComponents]
                        .filter((value, optionIndex, list) => list.indexOf(value) === optionIndex)
                        .map((component) => (
                          <option key={component} value={component}>
                            {component}
                          </option>
                        ))}
                    </select>
                  </label>

                  <span className="material-component-rule-per">per</span>

                  <label className="material-rules-field material-rules-field--grow">
                    <span className="admin-label">Per component</span>
                    <select
                      value={rule.perComponent}
                      onChange={(event) =>
                        onUpdateRule(index, { perComponent: event.target.value })
                      }
                      className="admin-input"
                    >
                      {perComponentOptions.map((component) => (
                        <option key={component} value={component}>
                          {component}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="material-component-rule-meta">
                  <code className="material-component-rule-preview">
                    {formatMaterialQuantityRule(rule)}
                  </code>
                  <button
                    type="button"
                    onClick={() => onRemoveRule(index)}
                    className="admin-action-link is-delete"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {message ? (
          <p
            className={cn(
              "text-sm",
              message.includes("Failed") ? "text-danger" : "text-muted",
            )}
          >
            {message}
          </p>
        ) : null}

        <div>
          <Button type="submit" disabled={saving} className="btn-glow">
            {saving ? "Saving…" : "Save component rules"}
          </Button>
        </div>
      </form>
    </AdminCard>
  );
}
