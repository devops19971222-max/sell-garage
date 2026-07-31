"use client";

import { AdminCard } from "@/components/admin/admin-card";
import type { MaterialConfig } from "@/components/admin/material-rules-editor-types";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function MaterialRulesFabricationForm({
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
          <p className="material-derived-rules-eyebrow">Cost override</p>
          <h3 className="material-derived-rules-title">Fabrication costs</h3>
          <p className="material-derived-rules-copy">
            Applied on the Material calculator as a percentage of the BOM material subtotal.
          </p>
        </div>

        <div className="material-fabrication-panel">
          <label className="material-rules-field">
            <span className="admin-label">Fabrication charge</span>
            <div className="material-fabrication-input">
              <input
                type="number"
                min={0}
                max={100}
                step={0.1}
                value={Number((config.fabricationChargePercent * 100).toFixed(2))}
                onChange={(event) =>
                  onConfigChange({
                    ...config,
                    fabricationChargePercent: Number(event.target.value) / 100,
                  })
                }
                className="admin-input"
              />
              <span className="material-fabrication-suffix">%</span>
            </div>
          </label>
          <p className="material-fabrication-hint">
            Example: 30% adds fabrication on top of the BOM material subtotal.
          </p>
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
            {saving ? "Saving…" : "Save fabrication rule"}
          </Button>
        </div>
      </form>
    </AdminCard>
  );
}
