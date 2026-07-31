"use client";

import { AdminTableLoading } from "@/components/admin/admin-table-loading";
import { Button } from "@/components/ui/button";
import {
  equipmentConfigToolbarDetail,
  FLEET_FIELD_META,
} from "@/constants/equipment-config-fields";
import { HELIX_DAILY_RATE_PRODUCT } from "@/constants/equipment-runtime-config";
import { displayNameForEquipmentProduct } from "@/lib/equipment-runtime";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

type FleetSetting = {
  id: string;
  product: string;
  minUnits: number;
  maxUnits: number;
  workingHoursPerDay: number;
  hoursPerHolePerColumn: number | null;
};

type EquipmentConstants = {
  maxDaysPerJob: number;
  fleetSettings: FleetSetting[];
};

type FleetFieldKey = keyof typeof FLEET_FIELD_META;

function formatFleetValue(setting: FleetSetting, key: FleetFieldKey) {
  const value = setting[key];
  if (value === null || value === undefined) return "";
  return String(value);
}

export function EquipmentConfigForm() {
  const [constants, setConstants] = useState<EquipmentConstants | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setLoading(true);

    fetch("/api/backoffice/master/equipment-config")
      .then((response) => response.json())
      .then((data) => setConstants(data as EquipmentConstants))
      .finally(() => setLoading(false));
  }, []);

  const fleetCount = constants?.fleetSettings.length ?? 0;
  const showHelixColumn = constants?.fleetSettings.some(
    (setting) => setting.product === HELIX_DAILY_RATE_PRODUCT,
  );

  const toolbarDetail = useMemo(
    () =>
      equipmentConfigToolbarDetail(
        constants?.fleetSettings ?? [],
        displayNameForEquipmentProduct,
      ),
    [constants?.fleetSettings],
  );

  function updateFleetSetting(product: string, key: FleetFieldKey, rawValue: string) {
    setConstants((current) => {
      if (!current) return current;

      return {
        ...current,
        fleetSettings: current.fleetSettings.map((setting) => {
          if (setting.product !== product) return setting;

          const nextValue =
            key === "hoursPerHolePerColumn" && rawValue.trim() === ""
              ? null
              : Number(rawValue);

          return { ...setting, [key]: nextValue };
        }),
      };
    });
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (!constants) return;

    setSaving(true);
    setMessage(null);
    const response = await fetch("/api/backoffice/master/equipment-config", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        maxDaysPerJob: constants.maxDaysPerJob,
        fleetSettings: constants.fleetSettings.map(
          ({ product, minUnits, maxUnits, workingHoursPerDay, hoursPerHolePerColumn }) => ({
            product,
            minUnits,
            maxUnits,
            workingHoursPerDay,
            hoursPerHolePerColumn,
          }),
        ),
      }),
    });
    setSaving(false);

    if (response.ok) {
      setConstants((await response.json()) as EquipmentConstants);
      setMessage("Equipment constants saved.");
    } else {
      setMessage("Failed to save constants.");
    }
  }

  return (
    <div className="grid gap-4">
      <div className="admin-table-toolbar">
        <div className="admin-table-toolbar-start">
          <div className="admin-table-toolbar-title">
            <span className="admin-table-toolbar-icon" aria-hidden>
              ⚙
            </span>
            <div>
              <p className="admin-table-toolbar-heading">Job constants</p>
              <p className="admin-table-toolbar-sub">{toolbarDetail}</p>
            </div>
          </div>
          {!loading && constants ? (
            <div className="admin-table-toolbar-chips">
              <span className="admin-stat-chip">1 job limit</span>
              <span className="admin-stat-chip is-accent">
                {fleetCount} fleet type{fleetCount === 1 ? "" : "s"}
              </span>
            </div>
          ) : null}
        </div>
      </div>

      {loading || !constants ? (
        <AdminTableLoading
          title="Loading constants"
          detail="Reading equipment fleet limits and scheduling constants…"
        />
      ) : (
        <form onSubmit={save} className="equipment-constants-panel">
          <section className="equipment-constants-section">
            <header className="equipment-constants-section-header">
              <p className="equipment-constants-section-eyebrow">Scheduling</p>
              <h3 className="equipment-constants-section-title">Job scheduling</h3>
              <p className="equipment-constants-section-desc">
                Global limit applied before the calculator adds more rental units.
              </p>
            </header>
            <div className="equipment-constants-section-body">
              <label className="equipment-constants-field">
                <span className="admin-label">Max days per job</span>
                <input
                  type="number"
                  step="1"
                  min={1}
                  value={constants.maxDaysPerJob}
                  onChange={(e) =>
                    setConstants({ ...constants, maxDaysPerJob: Number(e.target.value) })
                  }
                  className="admin-input equipment-constants-input tabular-nums"
                />
              </label>
            </div>
          </section>

          <section className="equipment-constants-section">
            <header className="equipment-constants-section-header">
              <p className="equipment-constants-section-eyebrow">Fleet</p>
              <h3 className="equipment-constants-section-title">Fleet limits</h3>
              <p className="equipment-constants-section-desc">
                One row per rental type with a day or hour rate — including footing equipment such
                as ExcavatorWithDrill. Values sync from the Rates tab automatically.
              </p>
            </header>

            {constants.fleetSettings.length > 0 ? (
              <div className="equipment-constants-section-body equipment-constants-section-body--flush">
                <div className="admin-table-shell admin-table-shell--nested equipment-constants-table-shell">
                  <div className="equipment-constants-table-scroll overflow-x-auto">
                    <table className="admin-data-table equipment-constants-table">
                      <thead>
                        <tr>
                          <th className="col-no">No.</th>
                          <th>Equipment</th>
                          <th className="col-numeric">Min units</th>
                          <th className="col-numeric">Max units</th>
                          <th className="col-numeric">Hours / day</th>
                          {showHelixColumn ? (
                            <th className="col-numeric">Hours / hole</th>
                          ) : null}
                        </tr>
                      </thead>
                      <tbody>
                        {constants.fleetSettings.map((setting, index) => {
                          const displayName = displayNameForEquipmentProduct(setting.product);
                          const isHelix = setting.product === HELIX_DAILY_RATE_PRODUCT;

                          return (
                            <tr key={setting.product}>
                              <td className="col-no">{index + 1}</td>
                              <td>
                                <div className="equipment-constants-equipment-cell">
                                  <span className="font-medium text-paper">{displayName}</span>
                                  {displayName !== setting.product ? (
                                    <span className="admin-cell-pill is-accent">
                                      {setting.product}
                                    </span>
                                  ) : null}
                                </div>
                              </td>
                              {(["minUnits", "maxUnits", "workingHoursPerDay"] as const).map(
                                (key) => {
                                  const field = FLEET_FIELD_META[key];
                                  return (
                                    <td key={key} className="col-numeric">
                                      <input
                                        type="number"
                                        step={field.step}
                                        value={formatFleetValue(setting, key)}
                                        onChange={(e) =>
                                          updateFleetSetting(setting.product, key, e.target.value)
                                        }
                                        className="admin-input equipment-constants-input equipment-constants-input--table tabular-nums"
                                        aria-label={`${displayName} ${field.label}`}
                                        required
                                      />
                                    </td>
                                  );
                                },
                              )}
                              {showHelixColumn ? (
                                <td className="col-numeric">
                                  {isHelix ? (
                                    <input
                                      type="number"
                                      step="0.01"
                                      value={formatFleetValue(setting, "hoursPerHolePerColumn")}
                                      onChange={(e) =>
                                        updateFleetSetting(
                                          setting.product,
                                          "hoursPerHolePerColumn",
                                          e.target.value,
                                        )
                                      }
                                      className="admin-input equipment-constants-input equipment-constants-input--table tabular-nums"
                                      aria-label={`${displayName} hours per hole`}
                                    />
                                  ) : (
                                    <span className="text-muted">—</span>
                                  )}
                                </td>
                              ) : null}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            ) : (
              <div className="equipment-constants-section-body">
                <div className="equipment-constants-empty">
                  <p className="text-sm font-medium text-paper">No fleet rows yet</p>
                  <p className="mt-1 text-sm text-muted">
                    Add a rate with metric <strong className="text-paper">day</strong> or{" "}
                    <strong className="text-paper">hour</strong> on the{" "}
                    <Link
                      href="/backoffice/master/equipment-products"
                      className="text-paper underline underline-offset-2"
                    >
                      Rates
                    </Link>{" "}
                    tab. A row will appear here for that equipment.
                  </p>
                </div>
              </div>
            )}
          </section>

          <footer className="equipment-constants-footer">
            <Button type="submit" className="btn-glow rounded-xl px-5" disabled={saving}>
              {saving ? "Saving…" : "Save constants"}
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
          </footer>
        </form>
      )}
    </div>
  );
}
