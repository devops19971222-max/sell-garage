"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";

type ColumnHeaderFilterProps = {
  label: string;
  values: string[];
  options: string[];
  onChange: (values: string[]) => void;
  formatOption?: (value: string) => string;
};

function computeMenuStyle(button: HTMLButtonElement, optionCount: number): React.CSSProperties {
  const rect = button.getBoundingClientRect();
  const menuWidth = Math.max(rect.width, 220);
  const viewportPadding = 8;
  const estimatedHeight = Math.min(280, 88 + optionCount * 36);

  let left = rect.left;
  let top = rect.bottom + 6;

  if (left + menuWidth > window.innerWidth - viewportPadding) {
    left = Math.max(viewportPadding, window.innerWidth - menuWidth - viewportPadding);
  }

  if (top + estimatedHeight > window.innerHeight - viewportPadding) {
    top = Math.max(viewportPadding, rect.top - estimatedHeight - 6);
  }

  return {
    position: "fixed",
    top,
    left,
    width: menuWidth,
    zIndex: 100,
  };
}

function formatOptionValue(value: string) {
  return value;
}

export function ColumnHeaderFilter({
  label,
  values,
  options,
  onChange,
  formatOption,
}: ColumnHeaderFilterProps) {
  const [open, setOpen] = useState(false);
  const [menuStyle, setMenuStyle] = useState<React.CSSProperties | null>(null);
  const [mounted, setMounted] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const isActive = values.length > 0;
  const format = formatOption ?? formatOptionValue;

  const displayText = useMemo(() => {
    if (values.length === 0) return label;
    if (values.length === 1) return format(values[0]);
    return `${label} (${values.length})`;
  }, [format, label, values]);

  const updateMenuPosition = useCallback(() => {
    const button = buttonRef.current;
    if (!button) return;
    setMenuStyle(computeMenuStyle(button, options.length));
  }, [options.length]);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;

    updateMenuPosition();

    function handlePointerDown(event: MouseEvent) {
      const target = event.target as Node;
      if (rootRef.current?.contains(target)) return;
      if (menuRef.current?.contains(target)) return;
      setOpen(false);
      setMenuStyle(null);
    }

    function handleReposition() {
      updateMenuPosition();
    }

    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("resize", handleReposition);
    window.addEventListener("scroll", handleReposition, true);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("resize", handleReposition);
      window.removeEventListener("scroll", handleReposition, true);
    };
  }, [open, updateMenuPosition]);

  function openMenu() {
    const button = buttonRef.current;
    if (!button) return;
    setMenuStyle(computeMenuStyle(button, options.length));
    setOpen(true);
  }

  function closeMenu() {
    setOpen(false);
    setMenuStyle(null);
  }

  function handleButtonClick() {
    if (open) {
      closeMenu();
      return;
    }
    openMenu();
  }

  function toggleOption(option: string) {
    if (values.includes(option)) {
      onChange(values.filter((value) => value !== option));
      return;
    }
    onChange([...values, option]);
  }

  const menu =
    open && menuStyle && mounted
      ? createPortal(
          <div
            ref={menuRef}
            className="admin-th-filter-menu"
            style={menuStyle}
            role="listbox"
            aria-multiselectable
          >
            <div className="admin-th-filter-menu-head">
              <span className="admin-th-filter-menu-title">{label}</span>
              <div className="admin-th-filter-menu-actions">
                <button
                  type="button"
                  className="admin-th-filter-menu-btn"
                  onClick={() => onChange([...options])}
                >
                  All
                </button>
                <button
                  type="button"
                  className="admin-th-filter-menu-btn"
                  onClick={() => onChange([])}
                >
                  Clear
                </button>
              </div>
            </div>

            <div className="admin-th-filter-options">
              {options.length === 0 ? (
                <p className="admin-th-filter-empty">No values</p>
              ) : (
                options.map((option) => {
                  const checked = values.includes(option);
                  return (
                    <label
                      key={option}
                      className={`admin-th-filter-option${checked ? " is-checked" : ""}`}
                    >
                      <input
                        type="checkbox"
                        className="admin-th-filter-checkbox"
                        checked={checked}
                        onChange={() => toggleOption(option)}
                      />
                      <span className="admin-th-filter-option-label">{format(option)}</span>
                    </label>
                  );
                })
              )}
            </div>
          </div>,
          document.body,
        )
      : null;

  return (
    <>
      <div ref={rootRef} className="admin-th-filter-root">
        <button
          ref={buttonRef}
          type="button"
          className={`admin-th-filter-trigger${isActive ? " is-active" : ""}${open ? " is-open" : ""}`}
          onClick={handleButtonClick}
          aria-expanded={open}
          aria-haspopup="listbox"
          aria-label={`Filter by ${label}`}
        >
          <span className="admin-th-filter-text">{displayText}</span>
          <span className="admin-th-filter-caret" aria-hidden>
            ▼
          </span>
          {isActive ? <span className="admin-th-filter-badge">{values.length}</span> : null}
        </button>
      </div>
      {menu}
    </>
  );
}
