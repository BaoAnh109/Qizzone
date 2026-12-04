/* Lucian UX/UI Prompt #433 · MIT License (c) 2026 Seokwoooo · https://lucianlabs.dev/uxui-prompt/#433 */
import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import "./Selection433.css";

interface Checkbox433Props {
  id?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  className?: string;
  boxClassName?: string;
  children: ReactNode;
}

export function Checkbox433({
  id,
  checked,
  onChange,
  disabled = false,
  className,
  boxClassName,
  children,
}: Checkbox433Props) {
  return (
    <label htmlFor={id} className={cn("ux u433-row relative", className)}>
      <input
        id={id}
        type="checkbox"
        className="u433-in"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span className={cn("u433-cb", boxClassName)} aria-hidden="true">
        <svg viewBox="0 0 24 24">
          <path d="m5.5 12.5 4 4 9-9.5" />
        </svg>
      </span>
      {children}
    </label>
  );
}

interface Radio433Props {
  id?: string;
  name: string;
  value: string;
  checked: boolean;
  onChange: () => void;
  disabled?: boolean;
  className?: string;
  children: ReactNode;
}

export function Radio433({
  id,
  name,
  value,
  checked,
  onChange,
  disabled = false,
  className,
  children,
}: Radio433Props) {
  return (
    <label htmlFor={id} className={cn("ux u433-row relative", className)}>
      <input
        id={id}
        type="radio"
        name={name}
        value={value}
        className="u433-in"
        checked={checked}
        disabled={disabled}
        onChange={onChange}
      />
      <span className="u433-rd" aria-hidden="true" />
      {children}
    </label>
  );
}

interface Switch433Props {
  id?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  className?: string;
  children: ReactNode;
}

export function Switch433({
  id,
  checked,
  onChange,
  disabled = false,
  className,
  children,
}: Switch433Props) {
  const [isPress, setIsPress] = useState(false);

  return (
    <label
      htmlFor={id}
      className={cn("ux u433-row u433-row-full relative", isPress && "is-press", className)}
      onPointerDown={(e) => {
        if (e.button === 0 && !disabled) setIsPress(true);
      }}
      onPointerUp={() => setIsPress(false)}
      onPointerLeave={() => setIsPress(false)}
      onPointerCancel={() => setIsPress(false)}
    >
      {children}
      <input
        id={id}
        type="checkbox"
        role="switch"
        className="u433-in"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        onKeyDown={(e) => {
          if (e.key === " " && !disabled) setIsPress(true);
        }}
        onKeyUp={() => setIsPress(false)}
      />
      <span className="u433-sw" aria-hidden="true" />
    </label>
  );
}
