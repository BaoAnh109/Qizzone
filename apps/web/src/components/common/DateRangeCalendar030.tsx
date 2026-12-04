/* Lucian UX/UI Prompt #030 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#030 */
import { useEffect, useMemo, useRef, useState } from "react";
import "./DateRangeCalendar030.css";

interface DateRangeCalendar030Props {
  startLabel?: string;
  endLabel?: string;
  initialStart?: Date | null;
  initialEnd?: Date | null;
  onApply: (startDate: Date, endDate: Date) => void;
}

const WEEKDAYS = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
const HOURS = Array.from({ length: 24 }, (_, i) => i);
const MINUTES = Array.from({ length: 60 }, (_, i) => i);
const WHEEL_ITEM_HEIGHT = 36;
const TIME_PRESETS = [
  { label: "07:00", h: 7, m: 0 },
  { label: "08:00", h: 8, m: 0 },
  { label: "13:30", h: 13, m: 30 },
  { label: "20:00", h: 20, m: 0 },
  { label: "23:59", h: 23, m: 59 },
];

interface WheelColumnProps {
  items: number[];
  value: number;
  suffix: string;
  ariaLabel: string;
  onChange: (next: number) => void;
}

function WheelColumn({ items, value, suffix, ariaLabel, onChange }: WheelColumnProps) {
  const listRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef<{ active: boolean; startY: number; startTop: number; moved: boolean }>({
    active: false,
    startY: 0,
    startTop: 0,
    moved: false,
  });
  const scrollTimerRef = useRef<number | null>(null);
  const isProgrammaticRef = useRef(false);

  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    const targetTop = value * WHEEL_ITEM_HEIGHT;
    if (Math.abs(el.scrollTop - targetTop) < 2) return;
    isProgrammaticRef.current = true;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({
      top: targetTop,
      behavior: prefersReduced ? "auto" : "smooth",
    });
    const timer = window.setTimeout(() => {
      isProgrammaticRef.current = false;
    }, 260);
    return () => window.clearTimeout(timer);
  }, [value]);

  const commitScrollValue = () => {
    const el = listRef.current;
    if (!el) return;
    const idx = Math.max(0, Math.min(items.length - 1, Math.round(el.scrollTop / WHEEL_ITEM_HEIGHT)));
    const nextVal = items[idx];
    if (nextVal !== undefined && nextVal !== value) {
      onChange(nextVal);
    }
  };

  const handleScroll = () => {
    if (isProgrammaticRef.current) return;
    if (scrollTimerRef.current !== null) {
      window.clearTimeout(scrollTimerRef.current);
    }
    scrollTimerRef.current = window.setTimeout(() => {
      commitScrollValue();
    }, 65);
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    const el = listRef.current;
    if (!el || event.pointerType === "touch") return;
    dragStateRef.current = {
      active: true,
      startY: event.clientY,
      startTop: el.scrollTop,
      moved: false,
    };
    el.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const el = listRef.current;
    const drag = dragStateRef.current;
    if (!el || !drag.active) return;
    const delta = event.clientY - drag.startY;
    if (Math.abs(delta) > 4) drag.moved = true;
    el.scrollTop = drag.startTop - delta;
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    const el = listRef.current;
    const drag = dragStateRef.current;
    if (!el || !drag.active) return;
    drag.active = false;
    if (el.hasPointerCapture(event.pointerId)) {
      el.releasePointerCapture(event.pointerId);
    }
    if (drag.moved) {
      const idx = Math.max(0, Math.min(items.length - 1, Math.round(el.scrollTop / WHEEL_ITEM_HEIGHT)));
      const targetTop = idx * WHEEL_ITEM_HEIGHT;
      el.scrollTo({ top: targetTop, behavior: "smooth" });
      if (items[idx] !== undefined && items[idx] !== value) {
        onChange(items[idx]);
      }
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowUp") {
      event.preventDefault();
      onChange(Math.max(items[0], value - 1));
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      onChange(Math.min(items[items.length - 1], value + 1));
    }
  };

  return (
    <div className="u030-wheel-col">
      <div
        ref={listRef}
        role="listbox"
        tabIndex={0}
        aria-label={ariaLabel}
        className="u030-wheel-list"
        onScroll={handleScroll}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={handleKeyDown}
      >
        {items.map((item) => {
          const isSelected = item === value;
          return (
            <button
              key={item}
              type="button"
              role="option"
              aria-selected={isSelected}
              tabIndex={-1}
              onClick={() => {
                if (!dragStateRef.current.moved) {
                  onChange(item);
                }
              }}
              className={`u030-wheel-item${isSelected ? " active" : ""}`}
            >
              <span>{String(item).padStart(2, "0")}</span>
              <small>{suffix}</small>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function keyOf(d: Date): number {
  return d.getFullYear() * 10000 + d.getMonth() * 100 + d.getDate();
}

function dateOf(k: number): Date {
  return new Date(Math.floor(k / 10000), Math.floor(k / 100) % 100, k % 100);
}

function formatDateLabel(k: number, hour: number, minute: number): string {
  const d = dateOf(k);
  const hh = String(hour).padStart(2, "0");
  const mm = String(minute).padStart(2, "0");
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")} · ${hh}:${mm}`;
}

export function DateRangeCalendar030({
  startLabel = "Ngày mở",
  endLabel = "Ngày đóng",
  initialStart = null,
  initialEnd = null,
  onApply,
}: DateRangeCalendar030Props) {
  const today = useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }, []);
  const todayKey = keyOf(today);

  const initAnchor = initialStart ?? today;
  const [cursor, setCursor] = useState({ y: initAnchor.getFullYear(), m: initAnchor.getMonth() });
  const [slideDir, setSlideDir] = useState<1 | -1 | 0>(0);
  const [start, setStart] = useState<number | null>(() => (initialStart ? keyOf(initialStart) : null));
  const [end, setEnd] = useState<number | null>(() => (initialEnd ? keyOf(initialEnd) : null));
  const [startTime, setStartTime] = useState(() => ({
    h: initialStart ? initialStart.getHours() : 0,
    m: initialStart ? initialStart.getMinutes() : 0,
  }));
  const [endTime, setEndTime] = useState(() => ({
    h: initialEnd ? initialEnd.getHours() : 23,
    m: initialEnd ? initialEnd.getMinutes() : 59,
  }));
  const [activeTimeTab, setActiveTimeTab] = useState<"start" | "end">("start");
  const [hover, setHover] = useState<number | null>(null);
  const [focusKey, setFocusKey] = useState<number | null>(null);
  const [appliedFlash, setAppliedFlash] = useState(false);
  const buttonRefs = useRef<Record<number, HTMLButtonElement | null>>({});

  const cells = useMemo(() => {
    const firstDay = new Date(cursor.y, cursor.m, 1).getDay();
    const totalDays = new Date(cursor.y, cursor.m + 1, 0).getDate();
    return Array.from({ length: 42 }, (_, idx) => {
      const dayNum = idx - firstDay + 1;
      if (dayNum < 1 || dayNum > totalDays) return null;
      const dt = new Date(cursor.y, cursor.m, dayNum);
      return { dayNum, key: keyOf(dt) };
    });
  }, [cursor.y, cursor.m]);

  let lo = start;
  let hi = end !== null ? end : start !== null && hover !== null ? hover : null;
  if (lo !== null && hi !== null && hi < lo) {
    [lo, hi] = [hi, lo];
  }

  const enabledKeys = cells
    .filter((c): c is { dayNum: number; key: number } => c !== null && c.key >= todayKey)
    .map((c) => c.key);
  const activeRovingKey =
    (focusKey && enabledKeys.includes(focusKey) ? focusKey : null) ??
    (start && enabledKeys.includes(start) ? start : null) ??
    enabledKeys[0] ??
    null;

  const handlePick = (k: number) => {
    if (start === null || end !== null) {
      setStart(k);
      setEnd(null);
      setActiveTimeTab("start");
    } else if (k === start) {
      setEnd(null);
      setActiveTimeTab("end");
    } else {
      setStart(Math.min(k, start));
      setEnd(Math.max(k, start));
      setActiveTimeTab("end");
    }
    setHover(null);
    setFocusKey(k);
  };

  const changeMonth = (step: -1 | 1) => {
    const next = new Date(cursor.y, cursor.m + step, 1);
    const minMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    if (next < minMonth) return;
    setSlideDir(step);
    setCursor({ y: next.getFullYear(), m: next.getMonth() });
  };

  const handleGridKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, currentKey: number) => {
    const offsets: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -7,
      ArrowDown: 7,
    };
    const step = offsets[event.key];
    if (!step) return;
    event.preventDefault();
    const nextDate = dateOf(currentKey);
    nextDate.setDate(nextDate.getDate() + step);
    if (nextDate < today) return;
    const nextKey = keyOf(nextDate);
    setFocusKey(nextKey);
    if (start !== null && end === null) setHover(nextKey);
    if (nextDate.getMonth() !== cursor.m || nextDate.getFullYear() !== cursor.y) {
      setSlideDir(nextDate > dateOf(currentKey) ? 1 : -1);
      setCursor({ y: nextDate.getFullYear(), m: nextDate.getMonth() });
    }
    requestAnimationFrame(() => {
      buttonRefs.current[nextKey]?.focus();
    });
  };

  const editingTime = activeTimeTab === "start" ? startTime : endTime;
  const setEditingTime = activeTimeTab === "start" ? setStartTime : setEndTime;
  const nights = start && end ? Math.round((dateOf(end).getTime() - dateOf(start).getTime()) / 86_400_000) : 0;

  return (
    <div className="u030">
      <div className="u030-pills">
        <button
          type="button"
          onClick={() => setActiveTimeTab("start")}
          className={`u030-pill text-left cursor-pointer ${activeTimeTab === "start" || !start ? "on" : ""}`}
        >
          <small>{startLabel}</small>
          <b className={start ? "" : "ph"}>
            {start ? formatDateLabel(start, startTime.h, startTime.m) : "Chọn ngày"}
          </b>
        </button>
        <button
          type="button"
          onClick={() => setActiveTimeTab("end")}
          className={`u030-pill text-left cursor-pointer ${activeTimeTab === "end" && start ? "on" : ""}`}
        >
          <small>{endLabel}</small>
          <b className={end ? "" : "ph"}>
            {end ? formatDateLabel(end, endTime.h, endTime.m) : "Chọn ngày"}
          </b>
        </button>
      </div>

      <div className="u030-body">
        <div className="u030-cal">
          <div className="u030-top">
            <div className="u030-m" aria-live="polite">
              <span
                key={`${cursor.y}-${cursor.m}`}
                className={slideDir === 1 ? "m-next" : slideDir === -1 ? "m-prev" : ""}
              >
                Tháng {cursor.m + 1}, {cursor.y}
              </span>
            </div>
            <div className="u030-nav">
              <button type="button" onClick={() => changeMonth(-1)} aria-label="Tháng trước">
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M10 3.5L5.5 8l4.5 4.5" />
                </svg>
              </button>
              <button type="button" onClick={() => changeMonth(1)} aria-label="Tháng sau">
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M6 3.5L10.5 8 6 12.5" />
                </svg>
              </button>
            </div>
          </div>

          <div className="u030-wk" aria-hidden="true">
            {WEEKDAYS.map((w) => (
              <span key={w}>{w}</span>
            ))}
          </div>

          <div
            className="u030-view"
            onPointerLeave={() => {
              if (hover !== null) setHover(null);
            }}
          >
            <div
              key={`${cursor.y}-${cursor.m}`}
              role="grid"
              className={`u030-grid ${slideDir === 1 ? "slide-next" : slideDir === -1 ? "slide-prev" : ""}`}
            >
              {cells.map((cell, idx) => {
                if (!cell) {
                  return <div key={`empty-${idx}`} className="u030-cell" role="gridcell" />;
                }
                const isPast = cell.key < todayKey;
                const isToday = cell.key === todayKey;
                const isStart = cell.key === (hi === null ? start : lo);
                const isEnd = hi !== null && cell.key === hi;
                const isIn = hi !== null && lo !== null && cell.key >= lo && cell.key <= hi;

                return (
                  <div
                    key={cell.key}
                    role="gridcell"
                    className={`u030-cell${isStart ? " s" : ""}${isEnd ? " e" : ""}${isIn ? " in" : ""}`}
                  >
                    <button
                      ref={(el) => {
                        buttonRefs.current[cell.key] = el;
                      }}
                      type="button"
                      disabled={isPast}
                      tabIndex={cell.key === activeRovingKey ? 0 : -1}
                      aria-label={formatDateLabel(cell.key, 0, 0)}
                      aria-selected={cell.key === start || cell.key === end}
                      className={`u030-d${isPast ? " past" : ""}${isToday ? " today" : ""}`}
                      onClick={() => !isPast && handlePick(cell.key)}
                      onPointerOver={() => {
                        if (!isPast && start !== null && end === null) setHover(cell.key);
                      }}
                      onKeyDown={(event) => handleGridKeyDown(event, cell.key)}
                    >
                      {cell.dayNum}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* iPhone-style Vertical Scroll Wheel Time Picker */}
        <div className="u030-time">
          <div className="u030-time-head">
            <div className="u030-time-tabs" role="tablist" aria-label="Chọn chỉnh giờ mở hoặc giờ đóng">
              <button
                type="button"
                role="tab"
                aria-selected={activeTimeTab === "start"}
                onClick={() => setActiveTimeTab("start")}
                className={`u030-time-tab${activeTimeTab === "start" ? " on" : ""}`}
              >
                Giờ mở
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTimeTab === "end"}
                onClick={() => setActiveTimeTab("end")}
                className={`u030-time-tab${activeTimeTab === "end" ? " on" : ""}`}
              >
                Giờ đóng
              </button>
            </div>
            <span className="u030-time-val">
              {String(editingTime.h).padStart(2, "0")}:{String(editingTime.m).padStart(2, "0")}
            </span>
          </div>

          <div className="u030-wheel-wrap">
            <div className="u030-wheel-highlight" aria-hidden="true" />
            <WheelColumn
              items={HOURS}
              value={editingTime.h}
              suffix="giờ"
              ariaLabel={activeTimeTab === "start" ? "Cuộn chọn giờ mở" : "Cuộn chọn giờ đóng"}
              onChange={(h) => setEditingTime((prev) => ({ ...prev, h }))}
            />
            <span className="u030-wheel-sep" aria-hidden="true">:</span>
            <WheelColumn
              items={MINUTES}
              value={editingTime.m}
              suffix="phút"
              ariaLabel={activeTimeTab === "start" ? "Cuộn chọn phút mở" : "Cuộn chọn phút đóng"}
              onChange={(m) => setEditingTime((prev) => ({ ...prev, m }))}
            />
          </div>

          <div className="u030-presets">
            {TIME_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => setEditingTime({ h: preset.h, m: preset.m })}
                className="u030-preset"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="u030-foot">
        <span className="u030-sum" aria-live="polite">
          {start && end ? (
            <>
              <b>{nights} ngày</b> · {dateOf(start).getDate()}/{dateOf(start).getMonth() + 1} – {dateOf(end).getDate()}/{dateOf(end).getMonth() + 1}
            </>
          ) : start ? (
            `Chọn ${endLabel.toLowerCase()}`
          ) : (
            "Chọn khoảng ngày"
          )}
        </span>
        <button
          type="button"
          className="u030-ok"
          aria-disabled={!(start && end)}
          onClick={() => {
            if (!start || !end) return;
            const sDate = dateOf(start);
            sDate.setHours(startTime.h, startTime.m, 0, 0);
            const eDate = dateOf(end);
            eDate.setHours(endTime.h, endTime.m, 0, 0);
            onApply(sDate, eDate);
            setAppliedFlash(true);
            window.setTimeout(() => setAppliedFlash(false), 1400);
          }}
        >
          {appliedFlash ? "Đã áp dụng" : "Áp dụng"}
        </button>
      </div>
    </div>
  );
}

export default DateRangeCalendar030;
