import React, { useState, useMemo, useRef, useEffect } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";

export interface FlatUnit {
  id: string;
  name: string;
  depth: number;
  hasChildren: boolean;
  ancestors?: string[];
}

export const UnitTreeSelect = ({
  units,
  value,
  onChange,
  allowAll = false,
  allLabel = "Tất cả",
  placeholder = "-- Chọn đơn vị --",
  className = "",
  variant = "filter", // "filter" (toolbar) | "form" (modal)
}: {
  units: FlatUnit[];
  value: string;
  onChange: (name: string) => void;
  allowAll?: boolean;
  allLabel?: string;
  placeholder?: string;
  className?: string;
  variant?: "filter" | "form";
}) => {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node))
        setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const toggle = (id: string) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const visibleUnits = useMemo(
    () =>
      units.filter((u) => {
        if (u.depth === 0) return true;
        return u.ancestors?.every((ancestor) => expanded.has(ancestor));
      }),
    [units, expanded],
  );

  const display = value === "ALL" ? allLabel : value || placeholder;

  return (
    <div ref={ref} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={
          variant === "form"
            ? `w-full min-w-0  border rounded-2xl px-5 py-4 text-sm font-extrabold flex justify-between items-center gap-3 outline-none shadow-inner transition-all ${
                open ? "border-yellow-400" : "border-white/30"
              }`
            : `w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border text-xs font-bold outline-none cursor-pointer shadow-inner transition-all ${
                open
                  ? "border-yellow-400 bg-[#0d274b]/90 backdrop-blur-2xl text-yellow-400"
                  : "border-white/20 bg-[#0d274b]/90 backdrop-blur-2xl text-yellow-400 hover:border-white/40"
              }`
        }
      >
        <span
          className={`min-w-0 flex-1 truncate text-left ${
            variant === "form" ? (value ? "text-white" : "text-white/40") : ""
          }`}
        >
          {display}
        </span>
        <ChevronDown
          size={variant === "form" ? 18 : 14}
          className={`shrink-0 transition-transform ${
            open ? "rotate-180" : ""
          } ${variant === "form" ? "text-white/50" : ""}`}
        />
      </button>

      {open && (
          <div className="absolute z-50 mt-1.5 w-full min-w-[260px] max-h-72 overflow-y-auto custom-scrollbar bg-[#0d274b]/90 backdrop-blur-2xl backdrop-saturate-150 border border-white/25 rounded-2xl shadow-[0_16px_40px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.2)] py-1.5">          {allowAll && (
            <button
              type="button"
              onClick={() => {
                onChange("ALL");
                setOpen(false);
              }}
              className={`w-full text-left px-3 py-2.5 text-sm font-bold hover:bg-white/10 ${
                value === "ALL" ? "text-yellow-400" : "text-white"
              }`}
            >
              {allLabel}
            </button>
          )}
          {visibleUnits.map((u) => (
            <div
              key={u.id}
              className="flex items-center hover:bg-white/10 transition-colors"
              style={{ paddingLeft: `${8 + u.depth * 20}px` }}
            >
              {u.hasChildren ? (
                <button
                  type="button"
                  onClick={() => toggle(u.id)}
                  className="p-2 text-cyan-300 shrink-0"
                >
                  {expanded.has(u.id) ? (
                    <ChevronDown size={16} />
                  ) : (
                    <ChevronRight size={16} />
                  )}
                </button>
              ) : (
                <span className="w-[32px] shrink-0" />
              )}
              <button
                type="button"
                onClick={() => {
                  onChange(u.name);
                  setOpen(false);
                }}
                title={u.name}
                className={`flex-1 text-left py-2.5 pr-3 text-sm break-words ${
                  value === u.name
                    ? "text-yellow-400 font-extrabold"
                    : u.hasChildren
                      ? "text-white font-bold"
                      : "text-white/80"
                }`}
              >
                {u.name}
              </button>
            </div>
          ))}
          {visibleUnits.length === 0 && (
            <p className="text-center text-white/40 text-xs py-4 italic">
              Chưa có đơn vị nào
            </p>
          )}
        </div>
      )}
    </div>
  );
};
