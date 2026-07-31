"use client";

import { useState, type ReactNode } from "react";
import { PortalSelect } from "@/components/portal/portal-select";
import {
  BUILDING_ANGLE_DEGREE_OPTIONS,
  BUILDING_CLEAR_HEIGHT_FT_OPTIONS,
  BUILDING_COLOR_OPTIONS,
  BUILDING_FINISH_OPTIONS,
  BUILDING_TRIM_OPTIONS,
} from "@/constants/building-appearance-fields";
import type { BuildingFormState } from "@/domain/building-form";
import { QUOTE_FOOTING_TYPES } from "@/constants/footing-price-fields";
import { MATERIAL_STRUCTURE_TYPES } from "@/constants/material-price-fields";
import {
  applyBuildingFinish,
  showsBuildingColorField,
  updateBuildingField,
} from "@/lib/building-config-fields";
import { cn } from "@/lib/utils";

type PortalBuildingConfigFieldsProps = {
  building: BuildingFormState;
  onChange: (building: BuildingFormState) => void;
  idPrefix?: string;
};

function BuildField({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor?: string;
  children: ReactNode;
}) {
  return (
    <div className="portal-build-field portal-build-field--compact">
      <label className="portal-build-field-label" htmlFor={htmlFor}>
        {label}
      </label>
      {children}
    </div>
  );
}

function SegmentControl({
  id,
  label,
  value,
  options,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  return (
    <div className="portal-build-field portal-build-field--compact">
      <span className="portal-build-field-label" id={`${id}-label`}>
        {label}
      </span>
      <div className="portal-build-segment" role="radiogroup" aria-labelledby={`${id}-label`}>
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={value === option.value}
            className={cn("portal-build-segment-btn", value === option.value && "is-active")}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function toOptions(values: readonly string[]) {
  return values.map((value) => ({ value, label: value }));
}

function InlineToggle({
  id,
  label,
  checked,
  onChange,
}: {
  id: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="portal-build-toggle portal-build-toggle--inline" htmlFor={id}>
      <input
        id={id}
        type="checkbox"
        className="portal-build-toggle-input"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span className="portal-build-toggle-track" aria-hidden>
        <span className="portal-build-toggle-thumb" />
      </span>
      <span className="portal-build-toggle-copy">
        <span className="portal-build-toggle-title">{label}</span>
      </span>
    </label>
  );
}

export function PortalBuildingConfigFields({
  building,
  onChange,
  idPrefix = "portal-building",
}: PortalBuildingConfigFieldsProps) {
  const [union, setUnion] = useState(false);

  function update<K extends keyof BuildingFormState>(key: K, value: BuildingFormState[K]) {
    onChange(updateBuildingField(building, key, value));
  }

  function updateFinish(nextFinish: string) {
    onChange(applyBuildingFinish(building, nextFinish));
  }

  const showColorField = showsBuildingColorField(building.finish);

  const angleOptions = [
    { value: "", label: "NA" },
    ...BUILDING_ANGLE_DEGREE_OPTIONS.map((degree) => ({
      value: String(degree),
      label: `${degree}°`,
    })),
  ];

  const clearHeightOptions = BUILDING_CLEAR_HEIGHT_FT_OPTIONS.map((heightFt) => ({
    value: String(heightFt),
    label: `${heightFt} ft`,
  }));

  return (
    <div className="portal-build-config-flat-grid">
      <BuildField label="Structure type" htmlFor={`${idPrefix}-structureType`}>
        <PortalSelect
          id={`${idPrefix}-structureType`}
          value={building.structureType}
          options={toOptions(MATERIAL_STRUCTURE_TYPES)}
          onChange={(value) => update("structureType", value)}
        />
      </BuildField>

      <BuildField label="Parking spaces" htmlFor={`${idPrefix}-parkingSpaces`}>
        <input
          id={`${idPrefix}-parkingSpaces`}
          type="number"
          min={1}
          max={500}
          step={1}
          className="portal-build-input portal-build-input--compact tabular-nums"
          value={building.parkingSpaces}
          onChange={(e) => update("parkingSpaces", Number(e.target.value))}
          required
        />
      </BuildField>

      <BuildField label="Footing type" htmlFor={`${idPrefix}-footingType`}>
        <PortalSelect
          id={`${idPrefix}-footingType`}
          value={building.footingType}
          options={toOptions(QUOTE_FOOTING_TYPES)}
          onChange={(value) => update("footingType", value)}
        />
      </BuildField>

      <BuildField label="Clear height" htmlFor={`${idPrefix}-clearHeightFt`}>
        <PortalSelect
          id={`${idPrefix}-clearHeightFt`}
          value={String(building.clearHeightFt)}
          options={clearHeightOptions}
          onChange={(value) => update("clearHeightFt", Number(value))}
        />
      </BuildField>

      <BuildField label="Angle" htmlFor={`${idPrefix}-angleDegrees`}>
        <PortalSelect
          id={`${idPrefix}-angleDegrees`}
          value={building.angleDegrees === null ? "" : String(building.angleDegrees)}
          options={angleOptions}
          onChange={(value) => update("angleDegrees", value === "" ? null : Number(value))}
        />
      </BuildField>

      <BuildField label="Finish" htmlFor={`${idPrefix}-finish`}>
        <PortalSelect
          id={`${idPrefix}-finish`}
          value={building.finish}
          options={toOptions(BUILDING_FINISH_OPTIONS)}
          onChange={updateFinish}
        />
      </BuildField>

      <BuildField label="Trim" htmlFor={`${idPrefix}-trim`}>
        <PortalSelect
          id={`${idPrefix}-trim`}
          value={building.trim}
          options={toOptions(BUILDING_TRIM_OPTIONS)}
          onChange={(value) => update("trim", value)}
        />
      </BuildField>

      {showColorField ? (
        <BuildField label="Color" htmlFor={`${idPrefix}-color`}>
          <PortalSelect
            id={`${idPrefix}-color`}
            value={building.color ?? "NA"}
            options={toOptions(BUILDING_COLOR_OPTIONS)}
            onChange={(value) => update("color", value)}
          />
        </BuildField>
      ) : null}

      <div className="portal-build-config-bottom">
        <SegmentControl
          id={`${idPrefix}-solarOrNonSolar`}
          label="Roof type"
          value={building.solarOrNonSolar}
          options={[
            { value: "Solar", label: "Solar" },
            { value: "Shadow", label: "Shadow" },
          ]}
          onChange={(value) => update("solarOrNonSolar", value)}
        />

        <div className="portal-build-config-toggles">
          <InlineToggle
            id={`${idPrefix}-prevailingWage`}
            label="Prevailing wage"
            checked={building.prevailingWage}
            onChange={(checked) => update("prevailingWage", checked)}
          />
          <InlineToggle
            id={`${idPrefix}-union`}
            label="Union"
            checked={union}
            onChange={setUnion}
          />
        </div>
      </div>
    </div>
  );
}
