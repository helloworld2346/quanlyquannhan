import React, { useState, useEffect, useMemo, useRef } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, ChevronRight } from "lucide-react";

export interface FlatUnit {
  id: string;
  name: string;
  depth: number;
  hasChildren: boolean;
  ancestors?: string[];
}

interface UnitTreeSelectProps {
  units: FlatUnit[];
  value: string;
  onChange: (name: string) => void;
  allowAll?: boolean;
  allLabel?: string;
  placeholder?: string;
  variant?: "filter" | "form";
  className?: string;
}

export const UnitTreeSelect = ({
  units,
  value,
  onChange,
  allowAll = false,
  allLabel = "Tất cả",
  placeholder = "-- Chọn đơn vị --",
  variant = "filter",
  className = "",
}: UnitTreeSelectProps) => {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [panelPos, setPanelPos] = useState({ top: 0, left: 0, width: 0 });
  const ref = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // Tính vị trí panel theo trigger (fixed positioning)
  const updatePanelPos = () => {
    if (ref.current) {
      const rect = ref.current.getBoundingClientRect();
      setPanelPos({
        top: rect.bottom + 8,
        left: rect.left,
        width: Math.max(rect.width, 280),
      });
    }
  };

  // Đóng dropdown khi click ra ngoài (cả trigger lẫn panel)
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (
        ref.current &&
        !ref.current.contains(e.target as Node) &&
        panelRef.current &&
        !panelRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Cập nhật vị trí khi mở + khi scroll/resize
  useEffect(() => {
    if (!open) return;
    updatePanelPos();
    window.addEventListener("scroll", updatePanelPos, true);
    window.addEventListener("resize", updatePanelPos);
    return () => {
      window.removeEventListener("scroll", updatePanelPos, true);
      window.removeEventListener("resize", updatePanelPos);
    };
  }, [open]);

  // Chỉ hiện node khi tất cả tổ tiên đều expanded
  const visibleUnits = useMemo(() => {
    const result: FlatUnit[] = [];
    const expandedStack: string[] = [];
    units.forEach((u) => {
      expandedStack.length = u.depth;
      const parentHidden = expandedStack.some((id) => !expanded.has(id));
      if (!parentHidden) result.push(u);
      if (u.hasChildren) expandedStack[u.depth] = u.id;
    });
    return result;
  }, [units, expanded]);

  const toggle = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const isForm = variant === "form";

  const panel = open ? (
    <div
      ref={panelRef}
      style={{
        position: "fixed",
        top: panelPos.top,
        left: panelPos.left,
        width: panelPos.width,
        maxWidth: "calc(100vw - 2rem)",
      }}
      className="z-[9999] max-h-72 overflow-y-auto custom-scrollbar bg-black/95 backdrop-blur-xl border border-yellow-400/50 rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.8)] py-2"
    >
      {allowAll && (
        <button
          type="button"
          onClick={() => {
            onChange("ALL");
            setOpen(false);
          }}
          className={`w-full text-left px-4 py-2.5 text-sm font-bold hover:bg-yellow-400/20 transition-colors ${
            value === "ALL" ? "text-yellow-400" : "text-white"
          }`}
        >
          {allLabel}
        </button>
      )}
      {visibleUnits.map((u) => (
        <div
          key={u.id}
          className="flex items-center hover:bg-yellow-400/20 transition-colors"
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
  ) : null;

  return (
    <div ref={ref} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={
          isForm
            ? `w-full flex items-center justify-between gap-2 border rounded-xl px-4 py-2.5 outline-none transition-all font-extrabold text-sm ${
                open
                  ? "border-yellow-400 bg-zinc-800/90 text-white"
                  : "border-white/30 bg-zinc-800/90 text-white hover:border-white/50"
              }`
            : `w-full flex items-center justify-between gap-2 px-4 py-3 rounded-xl border border-white/20 bg-[#0d274b]/90 text-white text-xs font-bold outline-none cursor-pointer shadow-inner transition-all ${
                open ? "border-yellow-400" : "hover:border-white/40"
              }`
        }
      >
        <span
          className={`truncate ${
            value && value !== "ALL"
              ? isForm
                ? "text-white"
                : "text-yellow-400"
              : "text-white/60"
          }`}
        >
          {value && value !== "ALL" ? value : allowAll ? allLabel : placeholder}
        </span>
        <ChevronDown
          size={isForm ? 18 : 16}
          className={`shrink-0 transition-transform ${
            open ? "rotate-180" : ""
          } ${isForm ? "text-white/50" : ""}`}
        />
      </button>

      {panel && createPortal(panel, document.body)}
    </div>
  );
};
