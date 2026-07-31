"use client";

import { AdminCard } from "@/components/admin/admin-card";
import {
  MATERIAL_RULES_CONFIG_FIELDS,
  type MaterialConfig,
} from "@/components/admin/material-rules-editor-types";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function MaterialRulesConstantsForm({
  config,
  message,
  saving,
  onConfigChange,
  onSubmit,
}: {
  config: MaterialConfig;
  message: string | null;
  saving: boolean;
  onConfigChange: (config: MaterialConfig) => void;
  onSubmit: (event: React.FormEvent) => void;
}) {
  return (
    <AdminCard padding="lg" variant="glass" className="material-rules-section">
      <form onSubmit={onSubmit} className="material-rules-form">
        <div className="material-rules-section-header">
          <p className="material-derived-rules-eyebrow">Length inputs</p>
          <h3 className="material-derived-rules-title">Derived rule constants</h3>
          <p className="material-derived-rules-copy">
            Purlins-per-bay and length values used when deriving totals above.
          </p>
        </div>

        <div className="material-rules-constants-grid">
          {MATERIAL_RULES_CONFIG_FIELDS.map((field) => (
            <label key={field.key} className="material-rules-constant-tile">
              <span className="admin-label">{field.label}</span>
              <input
                type="number"
                step={field.step}
                value={config[field.key]}
                onChange={(event) =>
                  onConfigChange({ ...config, [field.key]: Number(event.target.value) })
                }
                className="admin-input"
              />
            </label>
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
            {saving ? "Saving…" : "Save derived constants"}
          </Button>
        </div>
      </form>
    </AdminCard>
  );
}
