"use client";

import { AdminCard } from "@/components/admin/admin-card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";

type QuoteConfig = {
  currency: string;
  marginPercent: number;
  sqFtPerParkingSpace: number;
  costPerSqFtUsd: number;
  prevailingWageChargeUsd: number;
  perDiemChargeUsd: number;
  industryBenchmarkLow: number;
  industryBenchmarkHigh: number;
  highWindOrSnowBenchmark: number;
};

export function SettingsForm() {
  const [config, setConfig] = useState<QuoteConfig | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/backoffice/master/settings")
      .then((r) => r.json())
      .then((data) => setConfig(data));
  }, []);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (!config) return;

    setSaving(true);
    const response = await fetch("/api/backoffice/master/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(config),
    });
    setSaving(false);
    setMessage(response.ok ? "Settings saved successfully." : "Failed to save settings.");
  }

  if (!config) {
    return (
      <AdminCard>
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="h-10 animate-pulse rounded-lg bg-surface-raised" />
          ))}
        </div>
      </AdminCard>
    );
  }

  const fields: Array<{ key: keyof QuoteConfig; label: string; step?: string }> = [
    { key: "currency", label: "Currency" },
    { key: "marginPercent", label: "Margin % (0.3 = 30%)", step: "0.01" },
    { key: "sqFtPerParkingSpace", label: "Sq ft per parking space", step: "1" },
    { key: "costPerSqFtUsd", label: "Labor cost per sq ft ($)", step: "0.01" },
    { key: "prevailingWageChargeUsd", label: "Prevailing wage charge ($/sq ft)", step: "0.01" },
    { key: "perDiemChargeUsd", label: "Per diem charge ($/sq ft)", step: "0.01" },
    { key: "industryBenchmarkLow", label: "Industry benchmark low ($/sq ft)", step: "0.01" },
    { key: "industryBenchmarkHigh", label: "Industry benchmark high ($/sq ft)", step: "0.01" },
    { key: "highWindOrSnowBenchmark", label: "High wind/snow benchmark ($/sq ft)", step: "0.01" },
  ];

  return (
    <AdminCard>
      <form onSubmit={save} className="grid max-w-3xl gap-4 sm:grid-cols-2">
        {fields.map((field) => (
          <label key={field.key} className="grid gap-1.5">
            <span className="admin-label">{field.label}</span>
            <input
              type={field.key === "currency" ? "text" : "number"}
              step={field.step}
              value={config[field.key]}
              onChange={(e) =>
                setConfig({
                  ...config,
                  [field.key]:
                    field.key === "currency" ? e.target.value : Number(e.target.value),
                })
              }
              className="admin-input"
            />
          </label>
        ))}
        <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
          <Button type="submit" disabled={saving}>
            {saving ? "Saving…" : "Save settings"}
          </Button>
          {message ? (
            <p
              className={cn(
                "text-sm",
                message.includes("success") ? "text-success" : "text-danger",
              )}
            >
              {message}
            </p>
          ) : null}
        </div>
      </form>
    </AdminCard>
  );
}
