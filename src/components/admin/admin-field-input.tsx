"use client";

import { AdminAddOptionDialog } from "@/components/admin/admin-add-option-dialog";
import {
  formatDecimalInput,
  formatMoneyInput,
  isHoursField,
  isMoneyField,
  isWeightField,
  type AdminField,
} from "@/components/admin/admin-field-types";
import { useState } from "react";

const ADD_NEW_VALUE = "__add_new__";
const MANAGE_OPTIONS_VALUE = "__manage_options__";

const inputClassName = "admin-input";
const compactClassName = "admin-input admin-input-compact min-w-[80px]";

export function AdminFieldInput({
  field,
  options,
  value,
  onChange,
  onAddOption,
  onManageOptions,
  compact = false,
  required,
}: {
  field: AdminField;
  options?: string[];
  value: string;
  onChange: (value: string) => void;
  onAddOption?: (value: string) => void;
  onManageOptions?: () => void;
  compact?: boolean;
  required?: boolean;
}) {
  const className = compact ? compactClassName : inputClassName;
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [newValue, setNewValue] = useState("");

  if (field.type === "select") {
    const selectOptions = options ?? field.options ?? [];
    const sortedOptions = field.optionLabels
      ? selectOptions
      : [...selectOptions].sort((a, b) => a.localeCompare(b));

    if (value && !sortedOptions.includes(value)) {
      sortedOptions.unshift(value);
    }

    function optionLabel(option: string) {
      return field.optionLabels?.[option] ?? option;
    }

    function confirmNewValue() {
      const trimmed = newValue.trim();
      if (!trimmed) return;

      onAddOption?.(trimmed);
      onChange(trimmed);
      setNewValue("");
      setAddDialogOpen(false);
    }

    function cancelNewValue() {
      setNewValue("");
      setAddDialogOpen(false);
    }

    return (
      <>
        <select
          required={required}
          value={value}
          onChange={(e) => {
            if (e.target.value === ADD_NEW_VALUE) {
              setAddDialogOpen(true);
              return;
            }
            if (e.target.value === MANAGE_OPTIONS_VALUE) {
              onManageOptions?.();
              return;
            }
            onChange(e.target.value);
          }}
          className={className}
        >
          <option value="">Select…</option>
          {sortedOptions.map((option) => (
            <option key={option} value={option}>
              {optionLabel(option)}
            </option>
          ))}
          {field.allowAddNew ? (
            <>
              <option value={ADD_NEW_VALUE}>+ Add new value…</option>
              {onManageOptions ? (
                <option value={MANAGE_OPTIONS_VALUE}>Manage options…</option>
              ) : null}
            </>
          ) : null}
        </select>
        <AdminAddOptionDialog
          open={addDialogOpen}
          fieldLabel={field.label}
          value={newValue}
          onChange={setNewValue}
          onConfirm={confirmNewValue}
          onCancel={cancelNewValue}
        />
      </>
    );
  }

  if (isMoneyField(field) || isHoursField(field) || isWeightField(field)) {
    return (
      <input
        required={required}
        type="text"
        inputMode="decimal"
        placeholder="0.00"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={() => {
          if (value.trim() === "") return;
          onChange(
            isMoneyField(field) ? formatMoneyInput(value) : formatDecimalInput(value),
          );
        }}
        className={className}
      />
    );
  }

  return (
    <input
      required={required}
      type={field.type === "number" ? "number" : "text"}
      step={field.type === "number" ? "any" : undefined}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={className}
    />
  );
}
