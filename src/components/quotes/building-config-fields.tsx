"use client";

import {
  BUILDING_ANGLE_DEGREE_OPTIONS,
  BUILDING_CLEAR_HEIGHT_FT_OPTIONS,
  BUILDING_COLOR_OPTIONS,
  BUILDING_FINISH_OPTIONS,
  BUILDING_TRIM_OPTIONS,
} from "@/constants/building-appearance-fields";
import { QUOTE_FOOTING_TYPES } from "@/constants/footing-price-fields";
import {
  MATERIAL_PRODUCT_CODES,
  MATERIAL_STRUCTURE_TYPES,
} from "@/constants/material-price-fields";
import {
  createDefaultBuilding,
  type BuildingFormState,
} from "@/domain/building-form";
import {
  applyBuildingFinish,
  showsBuildingColorField,
  updateBuildingField,
} from "@/lib/building-config-fields";

export { createDefaultBuilding, type BuildingFormState };

type BuildingConfigFieldsProps = {
  building: BuildingFormState;
  onChange: (building: BuildingFormState) => void;
  idPrefix?: string;
};

export function BuildingConfigFields({
  building,
  onChange,
  idPrefix = "building",
}: BuildingConfigFieldsProps) {
  function update<K extends keyof BuildingFormState>(key: K, value: BuildingFormState[K]) {
    onChange(updateBuildingField(building, key, value));
  }

  function updateFinish(nextFinish: string) {
    onChange(applyBuildingFinish(building, nextFinish));
  }

  const showColorField = showsBuildingColorField(building.finish);

  return (
    <div className="grid items-start gap-x-4 gap-y-4 md:grid-cols-2">
      <label className="grid gap-1.5 text-sm text-paper-dk">
        Product code
        <select
          id={`${idPrefix}-productCode`}
          className="field-input"
          value={building.productCode}
          onChange={(e) => update("productCode", e.target.value)}
        >
          {MATERIAL_PRODUCT_CODES.map((product) => (
            <option key={product} value={product}>
              {product}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-1.5 text-sm text-paper-dk">
        Structure type
        <select
          id={`${idPrefix}-structureType`}
          className="field-input"
          value={building.structureType}
          onChange={(e) => update("structureType", e.target.value)}
        >
          {MATERIAL_STRUCTURE_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-1.5 text-sm text-paper-dk">
        Footing type
        <select
          id={`${idPrefix}-footingType`}
          className="field-input"
          value={building.footingType}
          onChange={(e) => update("footingType", e.target.value)}
        >
          {QUOTE_FOOTING_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </label>
      {building.footingType === "Spread Footing" ? (
        <label className="grid gap-1.5 text-sm text-paper-dk">
          Spread footing depth (LF)
          <input
            id={`${idPrefix}-spreadFootingDepth`}
            type="number"
            min={0.1}
            step={0.1}
            className="field-input"
            value={building.spreadFootingDepth}
            onChange={(e) => update("spreadFootingDepth", Number(e.target.value))}
          />
        </label>
      ) : null}
      <label className="grid gap-1.5 text-sm text-paper-dk">
        Parking spaces
        <input
          id={`${idPrefix}-parkingSpaces`}
          type="number"
          min={1}
          max={500}
          step={1}
          className="field-input tabular-nums"
          value={building.parkingSpaces}
          onChange={(e) => update("parkingSpaces", Number(e.target.value))}
          required
        />
      </label>
      <label className="grid gap-1.5 text-sm text-paper-dk">
        Solar or shadow
        <select
          id={`${idPrefix}-solarOrNonSolar`}
          className="field-input"
          value={building.solarOrNonSolar}
          onChange={(e) => update("solarOrNonSolar", e.target.value)}
        >
          <option value="Solar">Solar</option>
          <option value="Shadow">Shadow</option>
        </select>
      </label>
      <label className="grid gap-1.5 text-sm text-paper-dk">
        Finish
        <select
          id={`${idPrefix}-finish`}
          className="field-input"
          value={building.finish}
          onChange={(e) => updateFinish(e.target.value)}
        >
          {BUILDING_FINISH_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-1.5 text-sm text-paper-dk">
        Clear height
        <select
          id={`${idPrefix}-clearHeightFt`}
          className="field-input"
          value={building.clearHeightFt}
          onChange={(e) => update("clearHeightFt", Number(e.target.value))}
        >
          {BUILDING_CLEAR_HEIGHT_FT_OPTIONS.map((heightFt) => (
            <option key={heightFt} value={heightFt}>
              {heightFt} ft
            </option>
          ))}
        </select>
      </label>
      {showColorField ? (
        <label className="grid gap-1.5 text-sm text-paper-dk">
          Color
          <select
            id={`${idPrefix}-color`}
            className="field-input"
            value={building.color ?? "NA"}
            onChange={(e) => update("color", e.target.value)}
          >
            {BUILDING_COLOR_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
      ) : null}
      <label className="grid gap-1.5 text-sm text-paper-dk">
        Trim
        <select
          id={`${idPrefix}-trim`}
          className="field-input"
          value={building.trim}
          onChange={(e) => update("trim", e.target.value)}
        >
          {BUILDING_TRIM_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-1.5 text-sm text-paper-dk">
        Angle
        <select
          id={`${idPrefix}-angleDegrees`}
          className="field-input"
          value={building.angleDegrees ?? ""}
          onChange={(e) => {
            const value = e.target.value;
            update("angleDegrees", value === "" ? null : Number(value));
          }}
        >
          <option value="">NA</option>
          {BUILDING_ANGLE_DEGREE_OPTIONS.map((degree) => (
            <option key={degree} value={degree}>
              {degree}°
            </option>
          ))}
        </select>
      </label>
      <label className="flex items-center gap-2.5 self-end rounded-xl border border-line bg-surface-raised/60 px-3 py-2.5 text-sm text-paper-dk transition hover:border-line-strong md:col-span-2">
        <input
          id={`${idPrefix}-prevailingWage`}
          type="checkbox"
          className="h-4 w-4 accent-[var(--accent)]"
          checked={building.prevailingWage}
          onChange={(e) => update("prevailingWage", e.target.checked)}
        />
        Requires prevailing wage
      </label>
    </div>
  );
}
