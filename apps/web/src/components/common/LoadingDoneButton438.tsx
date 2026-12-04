/* Lucian UX/UI Prompt #438 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#438 */
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import "./LoadingDoneButton438.css";

interface LoadingDoneButton438Props {
  label: string;
  busyText?: string;
  doneText?: string;
  size?: "sm" | "md";
  disabled?: boolean;
  icon?: React.ReactNode;
  className?: string;
  onAction: () => Promise<boolean>;
}

export function LoadingDoneButton438({
  label,
  busyText = "Đang xuất bản...",
  doneText = "Đã xuất bản",
  size = "md",
  disabled = false,
  icon,
  className = "",
  onAction,
}: LoadingDoneButton438Props) {
  const [status, setStatus] = useState<"idle" | "busy" | "ok">("idle");
  const [isDown, setIsDown] = useState(false);
  const [isGrow, setIsGrow] = useState(false);
  const btnRef = useRef<HTMLButtonElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const fullWidthRef = useRef(0);
  const timersRef = useRef<number[]>([]);

  const circleSize = size === "sm" ? 38 : 44;

  const measure = () => {
    const btn = btnRef.current;
    const lbl = labelRef.current;
    if (!btn || !lbl || status !== "idle") return;
    btn.style.setProperty("--w", "auto");
    const w = Math.ceil(lbl.getBoundingClientRect().width);
    if (w > 0) {
      fullWidthRef.current = w;
      btn.style.setProperty("--w", `${w}px`);
    }
  };

  useLayoutEffect(() => {
    measure();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [label, size]);

  useEffect(() => {
    let active = true;
    const timers = timersRef.current;
    if (document.fonts && document.fonts.ready) {
      void document.fonts.ready.then(() => {
        if (active) measure();
      });
    }
    return () => {
      active = false;
      timers.forEach((id) => window.clearTimeout(id));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleClick = async () => {
    if (status !== "idle" || disabled) return;
    if (!fullWidthRef.current) measure();

    const btn = btnRef.current;
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setIsDown(false);
    setIsGrow(false);
    setStatus("busy");
    btn?.style.setProperty("--w", `${circleSize}px`);

    let succeeded: boolean;
    try {
      succeeded = await onAction();
    } catch {
      succeeded = false;
    }

    if (!btn || !btn.isConnected) return;

    if (!succeeded) {
      setIsGrow(true);
      setStatus("idle");
      if (fullWidthRef.current) btn.style.setProperty("--w", `${fullWidthRef.current}px`);
      const t = window.setTimeout(() => setIsGrow(false), rm ? 0 : 700);
      timersRef.current.push(t);
      return;
    }

    setStatus("ok");
    const t2 = window.setTimeout(() => {
      if (!btn.isConnected) return;
      setIsGrow(true);
      setStatus("idle");
      if (fullWidthRef.current) btn.style.setProperty("--w", `${fullWidthRef.current}px`);
      const t3 = window.setTimeout(() => {
        if (btn.isConnected) setIsGrow(false);
      }, rm ? 0 : 700);
      timersRef.current.push(t3);
    }, rm ? 600 : 1000);
    timersRef.current.push(t2);
  };

  return (
    <div className={`u438 ${className}`}>
      <button
        ref={btnRef}
        type="button"
        disabled={disabled}
        data-s={status}
        aria-busy={status === "busy" ? true : undefined}
        aria-disabled={status !== "idle" || disabled ? true : undefined}
        className={`u438-b${size === "sm" ? " sm" : ""}${isDown ? " is-down" : ""}${isGrow ? " is-grow" : ""}`}
        onPointerDown={(event) => {
          if (event.button === 0 && status === "idle" && !disabled) setIsDown(true);
        }}
        onPointerUp={() => setIsDown(false)}
        onPointerLeave={() => setIsDown(false)}
        onPointerCancel={() => setIsDown(false)}
        onClick={() => void handleClick()}
      >
        <span ref={labelRef} className="u438-l">
          {icon}
          <span>{label}</span>
        </span>
        <i className="u438-sp" aria-hidden="true" />
        <svg className="u438-ck" viewBox="0 0 24 24" aria-hidden="true">
          <path d="m5.5 12.5 4.5 4.5 8.5-9.5" />
        </svg>
        <i className="u438-ring" aria-hidden="true" />
      </button>
      <p className="u438-live" role="status">
        {status === "busy" ? busyText : status === "ok" ? doneText : ""}
      </p>
    </div>
  );
}

export default LoadingDoneButton438;
