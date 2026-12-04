/* Lucian UX/UI Prompt #030 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#030 */
import { useState } from "react";
import { Calendar, X } from "lucide-react";
import { DateRangeCalendar030 } from "@/components/common/DateRangeCalendar030";

interface DateRangeField030Props {
  label?: string;
  startLabel?: string;
  endLabel?: string;
  opensAt: string | null | undefined;
  closesAt: string | null | undefined;
  onChange: (next: { opensAt: string | null; closesAt: string | null }) => void;
}

function formatDateTimeDisplay(iso: string | null | undefined): string {
  if (!iso) return "Chưa đặt";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Chưa đặt";
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

export function DateRangeField030({
  label = "Thời gian mở – đóng đề",
  startLabel = "Mở bài từ",
  endLabel = "Đóng bài lúc",
  opensAt,
  closesAt,
  onChange,
}: DateRangeField030Props) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="space-y-2.5 sm:col-span-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium theme-text-secondary">{label}</span>
        {(opensAt || closesAt) && (
          <button
            type="button"
            onClick={() => onChange({ opensAt: null, closesAt: null })}
            className="inline-flex items-center gap-1 text-xs font-medium theme-text-muted hover:text-rose-600 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            Xóa lịch
          </button>
        )}
      </div>

      {/* Unified From -> To Trigger */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        className="flex min-h-12 w-full items-center justify-between gap-3 rounded-2xl border theme-border theme-surface px-4 py-2.5 text-left transition hover:border-primary/50 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
      >
        <div className="grid flex-1 grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-4">
          <div className="min-w-0">
            <span className="block text-[11px] font-semibold uppercase tracking-wide theme-text-muted">{startLabel}</span>
            <span className={`block truncate text-sm font-semibold tabular-nums ${opensAt ? "theme-text-primary" : "theme-text-muted"}`}>
              {formatDateTimeDisplay(opensAt)}
            </span>
          </div>
          <div className="min-w-0 sm:border-l sm:theme-border sm:pl-4">
            <span className="block text-[11px] font-semibold uppercase tracking-wide theme-text-muted">{endLabel}</span>
            <span className={`block truncate text-sm font-semibold tabular-nums ${closesAt ? "theme-text-primary" : "theme-text-muted"}`}>
              {formatDateTimeDisplay(closesAt)}
            </span>
          </div>
        </div>
        <Calendar className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
      </button>

      {isOpen && (
        <div className="flex justify-center pt-1">
          <DateRangeCalendar030
            startLabel={startLabel}
            endLabel={endLabel}
            initialStart={opensAt ? new Date(opensAt) : null}
            initialEnd={closesAt ? new Date(closesAt) : null}
            onApply={(startDate, endDate) => {
              onChange({
                opensAt: startDate.toISOString(),
                closesAt: endDate.toISOString(),
              });
              setIsOpen(false);
            }}
          />
        </div>
      )}
    </div>
  );
}

export default DateRangeField030;
