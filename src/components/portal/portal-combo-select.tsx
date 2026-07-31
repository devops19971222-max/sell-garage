"use client";

import type { PortalSelectOption } from "@/components/portal/portal-select";
import { cn } from "@/lib/utils";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { createPortal } from "react-dom";

export type ComboSelectTheme = "portal" | "backoffice";

type PortalComboSelectProps = {
  id: string;
  value: string;
  options: PortalSelectOption[];
  onChange: (value: string) => void;
  theme?: ComboSelectTheme;
  className?: string;
  disabled?: boolean;
  invalid?: boolean;
  placeholder?: string;
  onBlur?: () => void;
  "aria-describedby"?: string;
};

function ChevronIcon({ open, backoffice }: { open: boolean; backoffice?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      className={cn(
        backoffice ? "backoffice-select-chevron" : "portal-select-chevron",
        open && "is-open",
      )}
      aria-hidden
    >
      <path
        d="m6 9 6 6 6-6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function filterPortalOptions(options: PortalSelectOption[], query: string) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return options;

  return options.filter(
    (option) =>
      option.label.toLowerCase().includes(normalized) ||
      option.value.toLowerCase().includes(normalized),
  );
}

export function resolvePortalOptionValue(options: PortalSelectOption[], query: string) {
  const trimmed = query.trim();
  if (!trimmed) return null;

  const normalized = trimmed.toLowerCase();
  const exactValue = options.find((option) => option.value.toLowerCase() === normalized);
  if (exactValue) return exactValue.value;

  const exactLabel = options.find((option) => option.label.toLowerCase() === normalized);
  if (exactLabel) return exactLabel.value;

  const prefixMatch = options.find(
    (option) =>
      option.label.toLowerCase().startsWith(normalized) ||
      option.value.toLowerCase().startsWith(normalized),
  );
  if (prefixMatch) return prefixMatch.value;

  return null;
}

export function PortalComboSelect({
  id,
  value,
  options,
  onChange,
  theme = "portal",
  className,
  disabled = false,
  invalid = false,
  placeholder,
  onBlur,
  "aria-describedby": ariaDescribedBy,
}: PortalComboSelectProps) {
  const isBackoffice = theme === "backoffice";
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [menuStyle, setMenuStyle] = useState<CSSProperties>({});
  const [query, setQuery] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);
  const queryRef = useRef(query);
  const valueRef = useRef(value);
  const onBlurRef = useRef(onBlur);
  const skipBlurCommitRef = useRef(false);
  const themeRef = useRef(theme);
  themeRef.current = theme;

  queryRef.current = query;
  valueRef.current = value;
  onBlurRef.current = onBlur;

  const selected = options.find((option) => option.value === value);
  const filteredOptions = filterPortalOptions(options, query);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (document.activeElement !== inputRef.current) {
      setQuery(selected?.label ?? "");
    }
  }, [selected?.label, value]);

  const notifyBlur = useCallback(() => {
    onBlurRef.current?.();
  }, []);

  const closeMenu = useCallback(() => {
    setOpen(false);
  }, []);

  const commitQuery = useCallback((nextQuery: string, shouldNotifyBlur = false) => {
    const trimmed = nextQuery.trim();

    if (!trimmed) {
      const current = options.find((option) => option.value === valueRef.current);
      setQuery(current?.label ?? "");
      closeMenu();
      if (shouldNotifyBlur) notifyBlur();
      return;
    }

    const resolved = resolvePortalOptionValue(options, trimmed);
    if (resolved === null) {
      const current = options.find((option) => option.value === valueRef.current);
      setQuery(current?.label ?? trimmed);
    } else if (resolved !== valueRef.current) {
      onChange(resolved);
      const match = options.find((option) => option.value === resolved);
      setQuery(match?.label ?? trimmed);
    } else {
      setQuery(selected?.label ?? trimmed);
    }

    closeMenu();
    if (shouldNotifyBlur) notifyBlur();
  }, [closeMenu, notifyBlur, onChange, options, selected?.label]);

  function selectOption(nextValue: string) {
    skipBlurCommitRef.current = true;
    const match = options.find((option) => option.value === nextValue);
    onChange(nextValue);
    setQuery(match?.label ?? "");
    closeMenu();
    notifyBlur();
    window.setTimeout(() => {
      skipBlurCommitRef.current = false;
    }, 0);
  }

  useLayoutEffect(() => {
    if (!open) return;

    function updatePosition() {
      const trigger = rootRef.current;
      if (!trigger) return;

      const rect = trigger.getBoundingClientRect();
      const menuMaxHeight = 260;
      const gap = 6;
      const spaceBelow = window.innerHeight - rect.bottom - gap;
      const spaceAbove = rect.top - gap;
      const preferBelow = themeRef.current === "backoffice";
      const openUpward = preferBelow
        ? spaceBelow < 120 && spaceAbove > spaceBelow
        : spaceBelow < 160 && spaceAbove > spaceBelow;
      const availableSpace = openUpward ? spaceAbove : spaceBelow;

      setMenuStyle({
        position: "fixed",
        left: rect.left,
        width: rect.width,
        zIndex: 80,
        maxHeight: Math.min(menuMaxHeight, Math.max(availableSpace, 120)),
        overflowY: "auto",
        ...(openUpward
          ? { bottom: window.innerHeight - rect.top + gap }
          : { top: rect.bottom + gap }),
      });
    }

    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);

    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [open, filteredOptions.length]);

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: MouseEvent) {
      const target = event.target as Node;
      if (rootRef.current?.contains(target) || menuRef.current?.contains(target)) {
        return;
      }
      commitQuery(queryRef.current, true);
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        const current = options.find((option) => option.value === valueRef.current);
        setQuery(current?.label ?? "");
        closeMenu();
        notifyBlur();
        inputRef.current?.blur();
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [closeMenu, commitQuery, notifyBlur, open, options]);

  const menu =
    open && mounted
      ? createPortal(
          <ul
            ref={menuRef}
            id={`${id}-listbox`}
            className={cn(
              isBackoffice
                ? "backoffice-select-menu backoffice-select-menu--floating"
                : "portal-select-menu portal-select-menu--floating",
            )}
            style={menuStyle}
            role="listbox"
            aria-labelledby={id}
          >
            {filteredOptions.length > 0 ? (
              filteredOptions.map((option) => {
                const isSelected = option.value === value;

                return (
                  <li key={option.value} role="presentation">
                    <button
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      className={cn(
                        isBackoffice ? "backoffice-select-option" : "portal-select-option",
                        isSelected && "is-selected",
                      )}
                      onMouseDown={(event) => {
                        event.preventDefault();
                        selectOption(option.value);
                      }}
                    >
                      {option.label}
                    </button>
                  </li>
                );
              })
            ) : (
              <li role="presentation">
                <p className={isBackoffice ? "backoffice-combo-empty" : "portal-combo-empty"}>
                  No matches found
                </p>
              </li>
            )}
          </ul>,
          document.body,
        )
      : null;

  return (
    <>
      <div
        ref={rootRef}
        className={cn(
          isBackoffice ? "backoffice-combo-select" : "portal-select portal-combo-select",
          open && "is-open",
          invalid && "is-invalid",
          className,
        )}
      >
        <div className={isBackoffice ? "backoffice-combo-trigger" : "portal-combo-trigger"}>
          <input
            ref={inputRef}
            id={id}
            className={isBackoffice ? "backoffice-combo-input" : "portal-combo-input"}
            value={query}
            placeholder={placeholder}
            disabled={disabled}
            aria-invalid={invalid}
            aria-describedby={ariaDescribedBy}
            aria-autocomplete="list"
            aria-expanded={open}
            aria-controls={open ? `${id}-listbox` : undefined}
            role="combobox"
            onChange={(event) => {
              setQuery(event.target.value);
              if (!open) setOpen(true);
            }}
            onFocus={() => {
              if (!disabled) setOpen(true);
            }}
            onBlur={() => {
              window.setTimeout(() => {
                if (skipBlurCommitRef.current) return;
                if (
                  rootRef.current?.contains(document.activeElement) ||
                  menuRef.current?.contains(document.activeElement)
                ) {
                  return;
                }
                commitQuery(queryRef.current, true);
              }, 0);
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                if (filteredOptions[0]) {
                  selectOption(filteredOptions[0].value);
                } else {
                  commitQuery(queryRef.current, true);
                }
              }
              if (event.key === "ArrowDown") {
                event.preventDefault();
                setOpen(true);
              }
            }}
          />
          <button
            type="button"
            className={isBackoffice ? "backoffice-combo-toggle" : "portal-combo-toggle"}
            disabled={disabled}
            aria-label="Show options"
            tabIndex={-1}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => {
              if (disabled) return;
              if (open) {
                closeMenu();
                notifyBlur();
                inputRef.current?.blur();
                return;
              }
              setOpen(true);
              inputRef.current?.focus();
            }}
          >
            <ChevronIcon open={open} backoffice={isBackoffice} />
          </button>
        </div>
      </div>
      {menu}
    </>
  );
}
