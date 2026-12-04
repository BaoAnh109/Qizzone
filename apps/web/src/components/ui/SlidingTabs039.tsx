/* Lucian UX/UI Prompt #039 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#039 */
import { useEffect, useLayoutEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import "./SlidingTabs039.css";

export interface SlidingTabItem<T extends string | number> {
  value: T;
  label: string;
  badge?: string | number;
}

interface SlidingTabs039Props<T extends string | number> {
  items: readonly SlidingTabItem<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel?: string;
  className?: string;
}

export function SlidingTabs039<T extends string | number>({
  items,
  value,
  onChange,
  ariaLabel,
  className,
}: SlidingTabs039Props<T>) {
  const listRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const pillRef = useRef<HTMLSpanElement | null>(null);
  const activeIdx = Math.max(0, items.findIndex((item) => item.value === value));

  const syncPill = (animate: boolean) => {
    const tab = tabRefs.current[activeIdx];
    const pill = pillRef.current;
    if (!tab || !pill) return;
    if (!animate) pill.style.transition = "none";
    pill.style.setProperty("--x", `${tab.offsetLeft}px`);
    pill.style.setProperty("--w", `${tab.offsetWidth}px`);
    if (!animate) {
      void pill.offsetWidth;
      pill.style.transition = "";
    }
  };

  useLayoutEffect(() => {
    syncPill(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIdx, items.length]);

  useEffect(() => {
    const onResize = () => syncPill(false);
    window.addEventListener("resize", onResize);
    const listEl = listRef.current;
    let observer: ResizeObserver | undefined;
    if (listEl && typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(() => syncPill(false));
      observer.observe(listEl);
    }
    return () => {
      window.removeEventListener("resize", onResize);
      observer?.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIdx]);

  return (
    <div
      ref={listRef}
      role="tablist"
      aria-label={ariaLabel}
      className={cn("ux u039-tabs", className)}
    >
      <span ref={pillRef} className="u039-pill" aria-hidden="true" />
      {items.map((item, idx) => {
        const isSelected = item.value === value;
        return (
          <button
            key={String(item.value)}
            ref={(el) => {
              tabRefs.current[idx] = el;
            }}
            type="button"
            role="tab"
            aria-selected={isSelected}
            tabIndex={isSelected ? 0 : -1}
            className="u039-tab"
            onClick={() => onChange(item.value)}
            onKeyDown={(event) => {
              const dir =
                event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
              if (!dir) return;
              event.preventDefault();
              const nextIdx = (idx + dir + items.length) % items.length;
              const nextItem = items[nextIdx];
              if (nextItem) {
                onChange(nextItem.value);
                tabRefs.current[nextIdx]?.focus();
              }
            }}
          >
            {item.badge !== undefined && (
              <span className="u039-num" aria-hidden="true">
                {item.badge}
              </span>
            )}
            <span className="truncate">{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}
