import React, { useMemo, useState } from "react";
import { Soldier, SoldierCategory } from "../types";
import {
  PieChart,
  Users,
  Award,
  Shield,
  Activity,
  BookOpen,
  Globe,
} from "lucide-react";
import { isUnitMatch, buildUnitFilterOptions } from "../unitHelper";

export const UnitStatistics = ({ soldiers }: { soldiers: Soldier[] }) => {
  const [filterUnit, setFilterUnit] = useState("ALL");
  const [filterCategory, setFilterCategory] = useState("ALL");

  const availableUnits = useMemo(
    () => Array.from(new Set(soldiers.map((s: any) => s.unit).filter(Boolean))),
    [soldiers],
  );
  const unitFilterOptions = useMemo(
    () => buildUnitFilterOptions(availableUnits),
    [availableUnits],
  );

  const stats = useMemo(() => {
    const filtered = soldiers.filter((s: any) => {
      const matchUnit = isUnitMatch(s.unit, filterUnit);
      const matchCategory =
        filterCategory === "ALL" || s.che_do === filterCategory;
      return matchUnit && matchCategory;
    });

    const total = filtered.length;
    const partyMembers = filtered.filter(
      (s: any) => s.party_date && s.party_date.trim() !== "",
    ).length;
    const unionMembers = filtered.filter(
      (s: any) => s.youth_union_date && s.youth_union_date.trim() !== "",
    ).length;

    const rankStats: Record<string, number> = {};
    filtered.forEach((s: any) => {
      const r = s.rank || "Khác";
      rankStats[r] = (rankStats[r] || 0) + 1;
    });

    const healthStats: Record<string, number> = {
      "Loại 1": 0,
      "Loại 2": 0,
      "Loại 3": 0,
      "Loại 4": 0,
      "Loại 5": 0,
      "Loại 6": 0,
    };
    filtered.forEach((s: any) => {
      const h = s.health_class || "Loại 1";
      if (healthStats[h] !== undefined) healthStats[h]++;
    });

    const eduStats: Record<string, number> = {};
    filtered.forEach((s: any) => {
      const e = s.school_level || "Chưa cập nhật";
      eduStats[e] = (eduStats[e] || 0) + 1;
    });

    const ethStats: Record<string, number> = {};
    filtered.forEach((s: any) => {
      const eth = s.ethnicity || "Kinh";
      ethStats[eth] = (ethStats[eth] || 0) + 1;
    });

    const relStats: Record<string, number> = {};
    filtered.forEach((s: any) => {
      const rel = s.religion || "Không";
      relStats[rel] = (relStats[rel] || 0) + 1;
    });

    return {
      total,
      partyMembers,
      unionMembers,
      rankStats,
      healthStats,
      eduStats,
      ethStats,
      relStats,
    };
  }, [soldiers, filterUnit, filterCategory]);

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-10 font-sans">
      {/* THANH CÔNG CỤ - KÍNH MỜ */}
      <div className="flex flex-col md:flex-row justify-between items-center bg-white/10 backdrop-blur-md p-6 rounded-[2rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)] relative z-20">
        <div className="flex items-center gap-4 mb-4 md:mb-0">
          <div className="p-3 bg-red-500/20 border border-red-500/50 rounded-xl text-red-400 shadow-[0_0_15px_rgba(239,68,68,0.3)]">
            <PieChart size={24} />
          </div>
          <div>
            <h2 className="text-xl font-black text-yellow-400 uppercase tracking-tight drop-shadow-md">
              THỐNG KÊ TÌNH HÌNH ĐƠN VỊ
            </h2>
            <p className="text-xs font-bold text-gray-300 uppercase tracking-widest mt-0.5">
              Dữ liệu tổng hợp thời gian thực
            </p>
          </div>
        </div>

        <div className="flex gap-3">
          <select
            value={filterUnit}
            onChange={(e) => setFilterUnit(e.target.value)}
            className="px-4 py-3 rounded-xl border border-white/20 bg-black/60 text-yellow-400 font-bold text-xs outline-none shadow-inner cursor-pointer appearance-none"
          >
            <option value="ALL">Đơn vị: Tất cả</option>
            {unitFilterOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="px-4 py-3 rounded-xl border border-white/20 bg-black/60 text-yellow-400 font-bold text-xs outline-none shadow-inner cursor-pointer appearance-none"
          >
            <option value="ALL">Đối tượng: Tất cả</option>
            {Object.values(SoldierCategory).map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* CÁC THẺ TỔNG QUAN */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatBigCard
          title="TỔNG QUÂN SỐ"
          value={stats.total}
          icon={<Users size={32} />}
          color="text-blue-400"
          bg="bg-blue-500/10 border-blue-500/30"
          sub="Đồng chí"
        />
        <StatBigCard
          title="ĐẢNG VIÊN"
          value={stats.partyMembers}
          icon={<Award size={32} />}
          color="text-red-400"
          bg="bg-red-500/10 border-red-500/30"
          sub={`Chiếm ${stats.total ? ((stats.partyMembers / stats.total) * 100).toFixed(1) : 0}%`}
        />
        <StatBigCard
          title="ĐOÀN VIÊN"
          value={stats.unionMembers}
          icon={<Shield size={32} />}
          color="text-green-400"
          bg="bg-green-500/10 border-green-500/30"
          sub={`Chiếm ${stats.total ? ((stats.unionMembers / stats.total) * 100).toFixed(1) : 0}%`}
        />
      </div>

      {/* BẢNG CHI TIẾT */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-8">
          <StatTableBox
            title="THỐNG KÊ THEO CẤP BẬC"
            icon={<Award size={18} />}
          >
            {Object.entries(stats.rankStats).map(([rank, count]) => (
              <StatRow key={rank} label={rank} count={count} color="red" />
            ))}
          </StatTableBox>
          <StatTableBox title="TRÌNH ĐỘ HỌC VẤN" icon={<BookOpen size={18} />}>
            {Object.entries(stats.eduStats).map(([edu, count]) => (
              <StatRow key={edu} label={edu} count={count} color="blue" />
            ))}
          </StatTableBox>
        </div>

        <div className="space-y-8">
          <StatTableBox
            title="PHÂN LOẠI SỨC KHỎE"
            icon={<Activity size={18} />}
          >
            <div className="grid grid-cols-2 gap-4">
              {Object.entries(stats.healthStats).map(([type, count]) => (
                <div
                  key={type}
                  className={`p-4 rounded-2xl border flex flex-col items-center justify-center gap-2 ${count > 0 ? "bg-red-500/20 border-red-500/50 shadow-inner" : "border-white/10 bg-black/20 opacity-60"}`}
                >
                  <span
                    className={`text-xs font-bold uppercase tracking-widest ${count > 0 ? "text-red-300" : "text-gray-500"}`}
                  >
                    {type}
                  </span>
                  <span
                    className={`text-3xl font-black ${count > 0 ? "text-red-400" : "text-white"}`}
                  >
                    {count}
                  </span>
                </div>
              ))}
            </div>
          </StatTableBox>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
            <StatTableBox title="DÂN TỘC" icon={<Globe size={18} />}>
              {Object.entries(stats.ethStats).map(([k, v]) => (
                <StatRow key={k} label={k} count={v} color="green" />
              ))}
            </StatTableBox>
            <StatTableBox title="TÔN GIÁO" icon={<Shield size={18} />}>
              {Object.entries(stats.relStats).map(([k, v]) => (
                <StatRow key={k} label={k} count={v} color="orange" />
              ))}
            </StatTableBox>
          </div>
        </div>
      </div>
    </div>
  );
};

const StatBigCard = ({ title, value, icon, color, bg, sub }: any) => (
  <div
    className={`p-8 rounded-[2.5rem] flex items-center justify-between shadow-[0_8px_32px_0_rgba(0,0,0,0.4)] border backdrop-blur-md bg-white/10 ${bg}`}
  >
    <div>
      <p
        className={`text-[10px] font-black uppercase tracking-widest mb-2 opacity-80 ${color}`}
      >
        {title}
      </p>
      <p
        className={`text-5xl font-black tracking-tighter ${color} drop-shadow-md`}
      >
        {value}
      </p>
      <p className="text-[10px] font-bold mt-2 text-gray-300 uppercase tracking-wider">
        {sub}
      </p>
    </div>
    <div
      className={`p-4 bg-white/5 rounded-2xl border border-white/10 shadow-inner ${color}`}
    >
      {icon}
    </div>
  </div>
);

const StatTableBox = ({ title, icon, children }: any) => (
  <div className="bg-white/10 backdrop-blur-md p-6 rounded-[2.5rem] shadow-[0_8px_32px_0_rgba(0,0,0,0.4)] border border-white/20 flex flex-col h-full">
    <div className="flex items-center gap-2 mb-6 border-b border-white/10 pb-4">
      <div className="text-yellow-400">{icon}</div>
      <h3 className="font-black text-sm uppercase text-yellow-400 tracking-widest drop-shadow-md">
        {title}
      </h3>
    </div>
    <div className="flex-1 space-y-2 overflow-y-auto max-h-[300px] custom-scrollbar pr-2">
      {children}
    </div>
  </div>
);

const StatRow = ({ label, count, color }: any) => {
  const colors: any = {
    red: "text-red-400 bg-red-500/20 border-red-500/30",
    blue: "text-blue-400 bg-blue-500/20 border-blue-500/30",
    green: "text-green-400 bg-green-500/20 border-green-500/30",
    orange: "text-amber-400 bg-amber-500/20 border-amber-500/30",
  };
  return (
    <div className="flex justify-between items-center p-3 border border-white/10 bg-black/30 hover:bg-black/50 transition-colors rounded-xl shadow-inner">
      <span className="font-bold text-sm text-gray-300 capitalize">
        {label}
      </span>
      <span
        className={`font-black ${colors[color]} px-3 py-1 rounded-lg text-xs border`}
      >
        {count}
      </span>
    </div>
  );
};
