/* Lucian UX/UI Prompt #031 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#031 */
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";
import "./Select031.css";

export interface Select031Option<T extends string = string> {
  value: T;
  label: string;
}

interface Select031Props<T extends string = string> {
  id?: string;
  ariaLabel?: string;
  value: T;
  options: readonly Select031Option<T>[];
  onChange: (value: T) => void;
  disabled?: boolean;
  className?: string;
}

export function Select031<T extends string = string>({
  id,
  ariaLabel,
  value,
  options,
  onChange,
  disabled = false,
  className,
}: Select031Props<T>) {
  const autoId = useId();
  const controlId = id ?? autoId;
  const [isOpen, setIsOpen] = useState(false);
  const selectedIndex = Math.max(0, options.findIndex((opt) => opt.value === value));
  const [activeIndex, setActiveIndex] = useState(selectedIndex);
  const [menuPos, setMenuPos] = useState<{ top: number; left: number; width: number; isUp: boolean }>({
    top: 0,
    left: 0,
    width: 200,
    isUp: false,
  });

  const rootRef = useRef<HTMLDivElement | null>(null);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const listRef = useRef<HTMLUListElement | null>(null);
  const valueRef = useRef<HTMLSpanElement | null>(null);
  const typedRef = useRef("");
  const typeTimerRef = useRef<number | null>(null);

  const updateMenuPosition = useCallback(() => {
    const btn = buttonRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const estimatedHeight = options.length * 40 + 16;
    const spaceBelow = window.innerHeight - rect.bottom;
    const isUp = spaceBelow < estimatedHeight + 12 && rect.top > estimatedHeight + 12;
    setMenuPos({
      left: rect.left,
      width: rect.width,
      top: isUp ? rect.top - estimatedHeight - 6 : rect.bottom + 6,
      isUp,
    });
  }, [options.length]);

  useLayoutEffect(() => {
    if (!isOpen) return;
    updateMenuPosition();
  }, [isOpen, updateMenuPosition]);

  useEffect(() => {
    if (!isOpen) return;
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (
        rootRef.current &&
        !rootRef.current.contains(target) &&
        listRef.current &&
        !listRef.current.contains(target)
      ) {
        setIsOpen(false);
      }
    };
    const handleReposition = () => updateMenuPosition();
    document.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("resize", handleReposition);
    window.addEventListener("scroll", handleReposition, true);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("resize", handleReposition);
      window.removeEventListener("scroll", handleReposition, true);
    };
  }, [isOpen, updateMenuPosition]);

  useEffect(() => {
    return () => {
      if (typeTimerRef.current !== null) window.clearTimeout(typeTimerRef.current);
    };
  }, []);

  const openList = () => {
    if (disabled) return;
    setActiveIndex(selectedIndex);
    updateMenuPosition();
    setIsOpen(true);
    requestAnimationFrame(() => {
      listRef.current?.focus({ preventScroll: true });
    });
  };

  const closeList = (refocus: boolean) => {
    setIsOpen(false);
    if (refocus) {
      requestAnimationFrame(() => {
        buttonRef.current?.focus({ preventScroll: true });
      });
    }
  };

  const chooseIndex = (idx: number) => {
    const option = options[idx];
    if (!option) return;
    onChange(option.value);
    const el = valueRef.current;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (el && el.animate && !prefersReduced) {
      el.animate(
        [
          { transform: "translateY(8px)", opacity: 0 },
          { transform: "none", opacity: 1 },
        ],
        { duration: 380, easing: "cubic-bezier(0.34, 1.45, 0.64, 1)" }
      );
    }
    closeList(true);
  };

  const handleListKeyDown = (event: React.KeyboardEvent<HTMLUListElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      event.stopPropagation();
      setActiveIndex((prev) => Math.min(options.length - 1, prev + 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      event.stopPropagation();
      setActiveIndex((prev) => Math.max(0, prev - 1));
    } else if (event.key === "Home") {
      event.preventDefault();
      event.stopPropagation();
      setActiveIndex(0);
    } else if (event.key === "End") {
      event.preventDefault();
      event.stopPropagation();
      setActiveIndex(options.length - 1);
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      event.stopPropagation();
      chooseIndex(activeIndex);
    } else if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      closeList(true);
    } else if (event.key === "Tab") {
      closeList(false);
    } else if (event.key.length === 1) {
      typedRef.current += event.key.toLowerCase();
      if (typeTimerRef.current !== null) window.clearTimeout(typeTimerRef.current);
      typeTimerRef.current = window.setTimeout(() => {
        typedRef.current = "";
      }, 600);
      const hit = options.findIndex((opt) =>
        opt.label.toLowerCase().startsWith(typedRef.current)
      );
      if (hit >= 0) setActiveIndex(hit);
    }
  };

  const currentOption = options[selectedIndex];

  return (
    <div ref={rootRef} className={cn("ux u031-f", isOpen && "is-open", className)}>
      <button
        ref={buttonRef}
        id={controlId}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={ariaLabel}
        className="u031-btn"
        onClick={() => (isOpen ? closeList(true) : openList())}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            event.stopPropagation();
            openList();
          }
        }}
      >
        <span ref={valueRef} className="u031-v">
          <b>{currentOption?.label ?? ""}</b>
        </span>
        <svg className="u031-car" viewBox="0 0 18 18" aria-hidden="true">
          <path d="M4.5 7l4.5 4.5L13.5 7" />
        </svg>
      </button>

      {typeof document !== "undefined" &&
        createPortal(
          <ul
            ref={listRef}
            role="listbox"
            tabIndex={-1}
            aria-labelledby={controlId}
            className={cn("ux u031-list", isOpen && "is-open", menuPos.isUp && "is-up")}
            style={
              {
                "--i": activeIndex,
                top: `${menuPos.top}px`,
                left: `${menuPos.left}px`,
                width: `${menuPos.width}px`,
              } as React.CSSProperties
            }
            onKeyDown={handleListKeyDown}
            onBlur={() => {
              window.setTimeout(() => {
                const activeEl = document.activeElement;
                if (
                  rootRef.current &&
                  !rootRef.current.contains(activeEl) &&
                  listRef.current &&
                  !listRef.current.contains(activeEl)
                ) {
                  closeList(false);
                }
              }, 0);
            }}
          >
            <li className="u031-hl" role="presentation" aria-hidden="true" />
            {options.map((opt, idx) => (
              <li
                key={opt.value}
                role="option"
                aria-selected={opt.value === value}
                className="u031-o"
                onPointerMove={() => setActiveIndex(idx)}
                onClick={() => chooseIndex(idx)}
              >
                <span>{opt.label}</span>
                <svg className="u031-ck" viewBox="0 0 18 18" aria-hidden="true">
                  <path d="M4 9.5l3.5 3.5L14 6" />
                </svg>
              </li>
            ))}
          </ul>,
          document.body
        )}
    </div>
  );
}
