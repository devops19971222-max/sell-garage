"use client";

import { PortalComboSelect, type ComboSelectTheme } from "@/components/portal/portal-combo-select";
import { getUsCitiesForState } from "@/lib/us-cities";
import {
  getUsCitySelectHint,
  getUsCitySelectPlaceholder,
  toUsCitySelectOptions,
} from "@/lib/us-city-select";
import { useMemo } from "react";

type PortalUsCitySelectProps = {
  id: string;
  stateCode: string;
  value: string;
  onChange: (city: string) => void;
  theme?: ComboSelectTheme;
  onBlur?: () => void;
  error?: string;
  disabled?: boolean;
};

export function PortalUsCitySelect({
  id,
  stateCode,
  value,
  onChange,
  theme = "portal",
  onBlur,
  error,
  disabled: disabledProp = false,
}: PortalUsCitySelectProps) {
  const cities = useMemo(() => getUsCitiesForState(stateCode), [stateCode]);
  const options = useMemo(() => toUsCitySelectOptions(cities), [cities]);
  const disabled = disabledProp || !stateCode || cities.length === 0;
  const placeholder = getUsCitySelectPlaceholder(stateCode, cities.length);
  const showBackofficeHint = theme === "backoffice" && !error && cities.length > 0;
  const hint = showBackofficeHint ? getUsCitySelectHint(stateCode, cities.length) : null;

  return (
    <>
      <PortalComboSelect
        id={id}
        value={value}
        options={options}
        onChange={onChange}
        theme={theme}
        onBlur={onBlur}
        disabled={disabled}
        invalid={Boolean(error)}
        placeholder={placeholder}
        aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
      />
      {theme === "backoffice" ? (
        <div className="field-error-slot">
          {hint ? (
            <p id={`${id}-hint`} className="text-xs text-muted">
              {hint}
            </p>
          ) : null}
        </div>
      ) : null}
    </>
  );
}
