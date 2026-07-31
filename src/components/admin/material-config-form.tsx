"use client";

import { AdminCard } from "@/components/admin/admin-card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";

type MaterialConfig = {
  columnLength: number;
  fullCantileverBeamLength: number;
  semiCantileverBeamLength: number;
  tSpanBeamLength: number;
  purlinLength: number;
  sPurlinLength: number;
  tSpanPurlinsPerBeam: number;
  cantileverPurlinsPerBeam: number;
  fieldBoltsPerPurlin: number;
};

export function MaterialConfigForm() {
  const [config, setConfig] = useState<MaterialConfig | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/backoffice/master/material-config")
      .then((r) => r.json())
      .then((data) => setConfig(data));
  }, []);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (!config) return;

    setSaving(true);
    const response = await fetch("/api/backoffice/master/material-config", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(config),
    });
    setSaving(false);
    setMessage(response.ok ? "Material constraints saved." : "Failed to save constraints.");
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

  const fields: Array<{ key: keyof MaterialConfig; label: string; step?: string }> = [
    { key: "columnLength", label: "Column length (ft)", step: "0.1" },
    { key: "fullCantileverBeamLength", label: "Full-cantilever beam length (ft)", step: "0.1" },
    { key: "semiCantileverBeamLength", label: "Semi-cantilever beam length (ft)", step: "0.1" },
    { key: "tSpanBeamLength", label: "T-span beam length (ft)", step: "0.1" },
    { key: "purlinLength", label: "Purlin length (ft)", step: "0.1" },
    { key: "sPurlinLength", label: "S purlin length (ft)", step: "0.1" },
    { key: "tSpanPurlinsPerBeam", label: "T-span purlins per beam", step: "1" },
    { key: "cantileverPurlinsPerBeam", label: "Cantilever purlins per beam", step: "1" },
    { key: "fieldBoltsPerPurlin", label: "Field bolts per purlin", step: "1" },
  ];

  return (
    <AdminCard>
      <form onSubmit={save} className="grid max-w-3xl gap-4 sm:grid-cols-2">
        {fields.map((field) => (
          <label key={field.key} className="grid gap-1.5">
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
        <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
          <Button type="submit" disabled={saving}>
            {saving ? "Saving…" : "Save constraints"}
          </Button>
          {message ? (
            <p className={cn("text-sm", message.includes("saved") ? "text-success" : "text-danger")}>
              {message}
            </p>
          ) : null}
        </div>
      </form>
    </AdminCard>
  );
}
