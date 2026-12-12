"use client";

import { cn } from "@/lib/utils";

export function Tabs({
  items,
  value,
  onChange,
  className,
}: {
  items: { id: string; label: string; icon?: React.ReactNode }[];
  value: string;
  onChange: (id: string) => void;
  className?: string;
}) {
  return (
    <div
      role="tablist"
      className={cn(
        "no-scrollbar flex gap-1 overflow-x-auto rounded-xl border border-ink-200 bg-white p-1",
        className
      )}
    >
      {items.map((item) => (
        <button
          key={item.id}
          role="tab"
          aria-selected={value === item.id}
          onClick={() => onChange(item.id)}
          className={cn(
            "flex shrink-0 items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition",
            value === item.id
              ? "bg-brand-600 text-white shadow-sm"
              : "text-ink-600 hover:bg-ink-100"
          )}
        >
          {item.icon}
          {item.label}
        </button>
      ))}
    </div>
  );
}

export function Stepper({
  steps,
  current,
  onSelect,
}: {
  steps: string[];
  current: number;
  onSelect?: (i: number) => void;
}) {
  return (
    <ol className="flex flex-wrap items-center gap-2 text-sm">
      {steps.map((label, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li key={label} className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onSelect && i <= current && onSelect(i)}
              disabled={!onSelect || i > current}
              className={cn(
                "flex items-center gap-2 rounded-full border px-3 py-1.5 font-semibold transition",
                active && "border-brand-500 bg-brand-50 text-brand-700",
                done && "border-emerald-200 bg-emerald-50 text-emerald-700",
                !active && !done && "border-ink-200 bg-white text-ink-400"
              )}
            >
              <span
                className={cn(
                  "flex h-5 w-5 items-center justify-center rounded-full text-[11px]",
                  active && "bg-brand-600 text-white",
                  done && "bg-emerald-600 text-white",
                  !active && !done && "bg-ink-100 text-ink-500"
                )}
              >
                {done ? "✓" : i + 1}
              </span>
              {label}
            </button>
            {i < steps.length - 1 && (
              <span className="hidden h-px w-6 bg-ink-200 sm:block" />
            )}
          </li>
        );
      })}
    </ol>
  );
}
