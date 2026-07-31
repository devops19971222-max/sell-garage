"use client";

import { AdminTableLoading } from "@/components/admin/admin-table-loading";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";

type LaborConfig = {
  minWorkers: number;
  maxWorkers: number;
  workingHoursPerDay: number;
  supervisorHoursPerDay: number;
  pmHoursPerDay: number;
  maxDaysPerJob: number;
  supervisorPerDiemUsd: number;
  supervisorPrevailingWageUsd: number;
};

export function LaborConfigForm() {
  const [config, setConfig] = useState<LaborConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setLoading(true);
    fetch("/api/backoffice/master/labor-config")
      .then((r) => r.json())
      .then((data) => setConfig(data))
      .finally(() => setLoading(false));
  }, []);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (!config) return;

    setSaving(true);
    setMessage(null);
    const response = await fetch("/api/backoffice/master/labor-config", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(config),
    });
    setSaving(false);
    setMessage(response.ok ? "Labor constraints saved." : "Failed to save constraints.");
  }

  const fields: Array<{ key: keyof LaborConfig; label: string; step?: string }> = [
    { key: "minWorkers", label: "Minimum workers", step: "1" },
    { key: "maxWorkers", label: "Maximum workers", step: "1" },
    { key: "workingHoursPerDay", label: "Working hours per day", step: "0.5" },
    { key: "supervisorHoursPerDay", label: "Supervisor hours per day", step: "0.5" },
    { key: "pmHoursPerDay", label: "Project manager hours per day", step: "0.5" },
    { key: "maxDaysPerJob", label: "Max days per job", step: "1" },
    { key: "supervisorPerDiemUsd", label: "Supervisor per diem ($/hour)", step: "0.01" },
    { key: "supervisorPrevailingWageUsd", label: "Supervisor prevailing wage ($/hour)", step: "0.01" },
  ];

  return (
    <div className="grid gap-4">
      <div className="admin-table-toolbar">
        <div className="admin-table-toolbar-start">
          <div className="admin-table-toolbar-title">
            <span className="admin-table-toolbar-icon" aria-hidden>
              ⚙
            </span>
            <div>
              <p className="admin-table-toolbar-heading">Job constraints</p>
              <p className="admin-table-toolbar-sub">
                Worker limits, hours per day, and supervisor add-on rates.
              </p>
            </div>
          </div>
        </div>
      </div>

      {loading || !config ? (
        <AdminTableLoading
          title="Loading constraints"
          detail="Reading labor job limits and scheduling constants…"
        />
      ) : (
        <div className="admin-form-panel">
          <form onSubmit={save} className="admin-form-panel-inner">
            <div className="admin-form-panel-grid admin-form-panel-grid--wide">
              {fields.map((field) => (
                <label key={field.key} className="admin-form-field">
                  <span className="admin-label">{field.label}</span>
                  <input
                    type="number"
                    step={field.step}
                    value={config[field.key]}
                    onChange={(e) =>
                      setConfig({ ...config, [field.key]: Number(e.target.value) })
                    }
                    className="admin-input"
                  />
                </label>
              ))}
              <div className="admin-form-field admin-form-submit sm:col-span-2">
                <span className="admin-label">&nbsp;</span>
                <div className="flex flex-wrap items-center gap-3">
                  <Button type="submit" className="btn-glow rounded-xl px-5" disabled={saving}>
                    {saving ? "Saving…" : "Save constraints"}
                  </Button>
                  {message ? (
                    <p
                      className={cn(
                        "text-sm",
                        message.includes("saved") ? "text-success" : "text-danger",
                      )}
                    >
                      {message}
                    </p>
                  ) : null}
                </div>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
