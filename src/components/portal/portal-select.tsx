"use client";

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

export type PortalSelectOption = {
  value: string;
  label: string;
};

type PortalSelectProps = {
  id: string;
  value: string;
  options: PortalSelectOption[];
  onChange: (value: string) => void;
  className?: string;
  disabled?: boolean;
  invalid?: boolean;
  placeholder?: string;
  onBlur?: () => void;
  "aria-describedby"?: string;
};

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      className={cn("portal-select-chevron", open && "is-open")}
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

export function PortalSelect({
  id,
  value,
  options,
  onChange,
  className,
  disabled = false,
  invalid = false,
  placeholder,
  onBlur,
  "aria-describedby": ariaDescribedBy,
}: PortalSelectProps) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [menuStyle, setMenuStyle] = useState<CSSProperties>({});
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);
  const onBlurRef = useRef(onBlur);
  onBlurRef.current = onBlur;

  const selected = options.find((option) => option.value === value);
  const displayLabel = selected?.label ?? placeholder ?? options[0]?.label ?? "Select…";
  const showPlaceholder = !selected && Boolean(placeholder);

  const notifyBlur = useCallback(() => {
    onBlurRef.current?.();
  }, []);

  const closeMenu = useCallback(() => {
    setOpen(false);
    notifyBlur();
  }, [notifyBlur]);

  function toggleMenu() {
    if (disabled) return;
    if (open) {
      setOpen(false);
      notifyBlur();
      return;
    }
    setOpen(true);
  }

  function selectOption(nextValue: string) {
    onChange(nextValue);
    setOpen(false);
    notifyBlur();
  }

  useEffect(() => {
    setMounted(true);
  }, []);

  useLayoutEffect(() => {
    if (!open) return;

    function updatePosition() {
      const trigger = triggerRef.current;
      if (!trigger) return;

      const rect = trigger.getBoundingClientRect();
      const menuMaxHeight = 260;
      const gap = 6;
      const spaceBelow = window.innerHeight - rect.bottom - gap;
      const spaceAbove = rect.top - gap;
      const openUpward = spaceBelow < 160 && spaceAbove > spaceBelow;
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
  }, [open, options.length]);

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: MouseEvent) {
      const target = event.target as Node;
      if (triggerRef.current?.contains(target) || menuRef.current?.contains(target)) {
        return;
      }
      closeMenu();
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        closeMenu();
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [closeMenu, open]);

  const menu =
    open && mounted
      ? createPortal(
          <ul
            ref={menuRef}
            id={`${id}-listbox`}
            className="portal-select-menu portal-select-menu--floating"
            style={menuStyle}
            role="listbox"
            aria-labelledby={id}
          >
            {options.map((option) => {
              const isSelected = option.value === value;

              return (
                <li key={option.value} role="presentation">
                  <button
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    className={cn("portal-select-option", isSelected && "is-selected")}
                    onClick={() => selectOption(option.value)}
                  >
                    {option.label}
                  </button>
                </li>
              );
            })}
          </ul>,
          document.body,
        )
      : null;

  return (
    <>
      <div className={cn("portal-select", open && "is-open", invalid && "is-invalid", className)}>
        <button
          ref={triggerRef}
          type="button"
          id={id}
          role="combobox"
          className="portal-select-trigger"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={`${id}-listbox`}
          aria-invalid={invalid}
          aria-describedby={ariaDescribedBy}
          disabled={disabled}
          onClick={toggleMenu}
        >
          <span className={cn("portal-select-value", showPlaceholder && "is-placeholder")}>
            {displayLabel}
          </span>
          <ChevronIcon open={open} />
        </button>
      </div>
      {menu}
    </>
  );
}
