"use client";

import { AdminCard } from "@/components/admin/admin-card";
import { MaterialRulesComponentForm } from "@/components/admin/material-rules-component-form";
import { MaterialRulesConstantsForm } from "@/components/admin/material-rules-constants-form";
import { MaterialRulesDerivedSection } from "@/components/admin/material-rules-derived-section";
import {
  toRuleRows,
  type MaterialConfig,
  type QuantityRuleRow,
} from "@/components/admin/material-rules-editor-types";
import { MaterialRulesFabricationForm } from "@/components/admin/material-rules-fabrication-form";
import { MATERIAL_BOM_COMPONENTS } from "@/constants/material-bom-fields";
import {
  DEFAULT_MATERIAL_QUANTITY_RULES,
  MATERIAL_RULE_PER_COMPONENTS,
} from "@/constants/material-global-quantity-rules";
import { describeDerivedQuantityRules } from "@/lib/material-quantity-drivers";
import { useCallback, useEffect, useMemo, useState } from "react";

const componentOptions = [...MATERIAL_BOM_COMPONENTS];
const perComponentOptions = [...MATERIAL_RULE_PER_COMPONENTS];

export function MaterialRulesEditor() {
  const [config, setConfig] = useState<MaterialConfig | null>(null);
  const [rules, setRules] = useState<QuantityRuleRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [fabricationMessage, setFabricationMessage] = useState<string | null>(null);
  const [constantsMessage, setConstantsMessage] = useState<string | null>(null);
  const [rulesMessage, setRulesMessage] = useState<string | null>(null);
  const [savingFabrication, setSavingFabrication] = useState(false);
  const [savingConstants, setSavingConstants] = useState(false);
  const [savingRules, setSavingRules] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const [configResponse, rulesResponse] = await Promise.all([
      fetch("/api/backoffice/master/material-config"),
      fetch("/api/backoffice/master/material-quantity-rules"),
    ]);

    if (configResponse.ok) {
      const data = (await configResponse.json()) as MaterialConfig;
      setConfig({
        ...data,
        fabricationChargePercent: data.fabricationChargePercent ?? 0.3,
      });
    }

    if (rulesResponse.ok) {
      const rows = (await rulesResponse.json()) as QuantityRuleRow[];
      setRules(
        rows.length > 0
          ? toRuleRows(rows)
          : DEFAULT_MATERIAL_QUANTITY_RULES.map((rule, index) => ({
              ...rule,
              sortOrder: rule.sortOrder ?? index,
            })),
      );
    } else {
      setRules(
        DEFAULT_MATERIAL_QUANTITY_RULES.map((rule, index) => ({
          ...rule,
          sortOrder: rule.sortOrder ?? index,
        })),
      );
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const derivedRules = useMemo(
    () => (config ? describeDerivedQuantityRules(config) : []),
    [config],
  );

  const usedComponents = useMemo(() => new Set(rules.map((rule) => rule.component)), [rules]);

  const availableComponents = componentOptions.filter(
    (component) => !usedComponents.has(component),
  );

  function updateRule(index: number, patch: Partial<QuantityRuleRow>) {
    setRules((current) =>
      current.map((rule, ruleIndex) => (ruleIndex === index ? { ...rule, ...patch } : rule)),
    );
  }

  function addRule() {
    const component = availableComponents[0];
    if (!component) return;

    setRules((current) => [
      ...current,
      {
        component,
        quantity: 1,
        perComponent: "Column",
        sortOrder: current.length,
      },
    ]);
  }

  function removeRule(index: number) {
    setRules((current) =>
      current
        .filter((_, ruleIndex) => ruleIndex !== index)
        .map((rule, ruleIndex) => ({ ...rule, sortOrder: ruleIndex })),
    );
  }

  async function saveConfig(
    event: React.FormEvent,
    section: "fabrication" | "constants",
  ) {
    event.preventDefault();
    if (!config) return;

    const setSaving = section === "fabrication" ? setSavingFabrication : setSavingConstants;
    const setMessage = section === "fabrication" ? setFabricationMessage : setConstantsMessage;
    const okMessage =
      section === "fabrication" ? "Fabrication rule saved." : "Derived constants saved.";
    const failMessage =
      section === "fabrication"
        ? "Failed to save fabrication rule."
        : "Failed to save derived constants.";

    setSaving(true);
    const response = await fetch("/api/backoffice/master/material-config", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(config),
    });
    setSaving(false);
    setMessage(response.ok ? okMessage : failMessage);
  }

  async function saveRules(event: React.FormEvent) {
    event.preventDefault();

    setSavingRules(true);
    const response = await fetch("/api/backoffice/master/material-quantity-rules", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        rules: rules.map((rule, index) => ({
          component: rule.component,
          quantity: Number(rule.quantity),
          perComponent: rule.perComponent,
          sortOrder: index,
        })),
      }),
    });
    setSavingRules(false);

    if (response.ok) {
      const saved = (await response.json()) as QuantityRuleRow[];
      setRules(toRuleRows(saved));
      setRulesMessage("Component quantity rules saved.");
      return;
    }

    setRulesMessage("Failed to save component quantity rules.");
  }

  if (loading || !config) {
    return (
      <div className="material-rules-page grid gap-6">
        <AdminCard padding="lg" variant="glass">
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="h-14 animate-pulse rounded-xl bg-surface-raised" />
            ))}
          </div>
        </AdminCard>
      </div>
    );
  }

  return (
    <div className="material-rules-page grid gap-6">
      <MaterialRulesDerivedSection rules={derivedRules} />

      <div className="material-rules-split">
        <MaterialRulesFabricationForm
          config={config}
          message={fabricationMessage}
          saving={savingFabrication}
          onConfigChange={setConfig}
          onSubmit={(event) => saveConfig(event, "fabrication")}
        />

        <MaterialRulesConstantsForm
          config={config}
          message={constantsMessage}
          saving={savingConstants}
          onConfigChange={setConfig}
          onSubmit={(event) => saveConfig(event, "constants")}
        />
      </div>

      <MaterialRulesComponentForm
        rules={rules}
        availableComponents={availableComponents}
        perComponentOptions={perComponentOptions}
        message={rulesMessage}
        saving={savingRules}
        onAddRule={addRule}
        onRemoveRule={removeRule}
        onUpdateRule={updateRule}
        onSubmit={saveRules}
      />
    </div>
  );
}
