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
import {
  isUnitMatch,
  buildUnitFilterOptions,
  flattenUnitNames,
} from "../unitHelper";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  CartesianGrid,
  PieChart as RePieChart,
  Pie,
  Cell,
  RadialBarChart,
  RadialBar,
  PolarAngleAxis,
} from "recharts";
import { Unit } from "@/src/type/units";

// ===== Shared styles =====
const TOOLTIP_STYLE = {
  backgroundColor: "#18181b",
  border: "1px solid rgba(255,255,255,0.2)",
  borderRadius: 12,
  fontSize: 12,
};
const GRID = (
  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
);
const EDU_COLORS = [
  "#facc15",
  "#3b82f6",
  "#22c55e",
  "#a855f7",
  "#f97316",
  "#9ca3af",
];

export const UnitStatistics = ({
  soldiers,
  unitTree = [],
}: {
  soldiers: Soldier[];
  unitTree?: Unit[];
}) => {
  const [filterUnit, setFilterUnit] = useState("ALL");
  const [filterCategory, setFilterCategory] = useState("ALL");

  const availableUnits = useMemo(
    () =>
      Array.from(
        new Set([
          ...flattenUnitNames(unitTree),
          ...soldiers.map((s: any) => s.unit).filter(Boolean),
        ]),
      ),
    [soldiers, unitTree],
  );
  const unitFilterOptions = useMemo(
    () => buildUnitFilterOptions(availableUnits),
    [availableUnits],
  );

  const filtered = useMemo(
    () =>
      soldiers.filter((s: any) => {
        const matchUnit = isUnitMatch(s.unit, filterUnit);
        const matchCategory =
          filterCategory === "ALL" || s.che_do === filterCategory;
        return matchUnit && matchCategory;
      }),
    [soldiers, filterUnit, filterCategory],
  );

  const stats = useMemo(() => {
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
  }, [filtered]);

  // Stacked bar: quân số theo đơn vị (toàn bộ, không theo filter)
  const unitStackData = useMemo(() => {
    const map: Record<string, any> = {};
    soldiers
      .filter((s: any) => !s.isDemobilized)
      .forEach((s: any) => {
        const unit = s.unit || "Chưa rõ";
        if (!map[unit])
          map[unit] = { unit, sq: 0, qncn: 0, hsqcs: 0, other: 0, total: 0 };
        if (s.che_do === SoldierCategory.SY_QUAN) map[unit].sq++;
        else if (s.che_do === SoldierCategory.QNCN) map[unit].qncn++;
        else if (s.che_do === SoldierCategory.HSQ_CS) map[unit].hsqcs++;
        else map[unit].other++;
        map[unit].total++;
      });
    return Object.values(map).sort((a: any, b: any) => b.total - a.total);
  }, [soldiers]);

  // Donut: cơ cấu đối tượng
  const categoryPieData = useMemo(() => {
    const count = (cat: SoldierCategory) =>
      filtered.filter((s: any) => s.che_do === cat).length;
    return [
      {
        name: "Sỹ quan",
        value: count(SoldierCategory.SY_QUAN),
        color: "#facc15",
      },
      { name: "QNCN", value: count(SoldierCategory.QNCN), color: "#3b82f6" },
      {
        name: "HSQ-CS",
        value: count(SoldierCategory.HSQ_CS),
        color: "#22c55e",
      },
    ].filter((d) => d.value > 0);
  }, [filtered]);

  // Bar: cấp bậc
  const rankChartData = useMemo(
    () =>
      Object.entries(stats.rankStats)
        .map(([rank, count]) => ({ rank, count }))
        .sort((a, b) => (b.count as number) - (a.count as number)),
    [stats.rankStats],
  );

  // RadialBar: sức khỏe (% theo tổng)
  const healthRadialData = useMemo(() => {
    const colors: Record<string, string> = {
      "Loại 1": "#22c55e",
      "Loại 2": "#84cc16",
      "Loại 3": "#facc15",
      "Loại 4": "#f97316",
      "Loại 5": "#ef4444",
      "Loại 6": "#991b1b",
    };
    return Object.entries(stats.healthStats)
      .map(([name, count]) => ({
        name,
        value: count as number,
        pct: stats.total
          ? Math.round(((count as number) / stats.total) * 100)
          : 0,
        fill: colors[name] || "#9ca3af",
      }))
      .filter((d) => d.value > 0)
      .sort((a, b) => b.value - a.value);
  }, [stats.healthStats, stats.total]);

  // Pie: trình độ học vấn
  const eduPieData = useMemo(
    () =>
      Object.entries(stats.eduStats)
        .map(([name, value], i) => ({
          name,
          value: value as number,
          color: EDU_COLORS[i % EDU_COLORS.length],
        }))
        .filter((d) => d.value > 0)
        .sort((a, b) => b.value - a.value),
    [stats.eduStats],
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-10 font-sans">
      {/* THANH CÔNG CỤ */}
      <div className="flex flex-col md:flex-row justify-between items-center bg-white/10 backdrop-blur-md p-6 rounded-[2rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)] relative z-20">
        <div className="flex items-center gap-4 mb-4 md:mb-0">
          <div className="p-3 bg-red-500/20 border border-red-500/50 rounded-xl text-red-400 shadow-[0_0_15px_rgba(239,68,68,0.3)]">
            <PieChart size={24} />
          </div>
          <div>
            <h2 className="text-xl font-black text-yellow-400 uppercase tracking-tight drop-shadow-md">
              THỐNG KÊ TÌNH HÌNH ĐƠN VỊ
            </h2>
            <p className="text-xs font-bold text-white/70 uppercase tracking-widest mt-0.5">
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

      {/* KPI CARDS */}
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

      {/* BIỂU ĐỒ */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Stacked bar: quân số theo đơn vị */}
        <ChartCard title="QUÂN SỐ THEO ĐƠN VỊ" icon={<Users size={18} />}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={unitStackData}
              layout="vertical"
              margin={{ left: 10, right: 20 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgba(255,255,255,0.1)"
                horizontal={false}
              />
              <XAxis
                type="number"
                tick={{ fill: "#fff", fontSize: 11 }}
                allowDecimals={false}
              />
              <YAxis
                type="category"
                dataKey="unit"
                width={110}
                tick={{ fill: "#fff", fontSize: 10 }}
              />
              <Tooltip
                contentStyle={TOOLTIP_STYLE}
                labelStyle={{ color: "#facc15" }}
                itemStyle={{ color: "#fff" }}
                cursor={{ fill: "rgba(255,255,255,0.08)" }}
              />
              <Legend
                wrapperStyle={{ fontSize: 11 }}
                formatter={(v) => <span style={{ color: "#fff" }}>{v}</span>}
              />
              <Bar dataKey="sq" name="Sỹ quan" stackId="a" fill="#facc15" />
              <Bar dataKey="qncn" name="QNCN" stackId="a" fill="#3b82f6" />
              <Bar dataKey="hsqcs" name="HSQ-CS" stackId="a" fill="#22c55e" />
              <Bar
                dataKey="other"
                name="Khác"
                stackId="a"
                fill="#9ca3af"
                radius={[0, 6, 6, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Donut: cơ cấu đối tượng */}
        <ChartCard title="CƠ CẤU ĐỐI TƯỢNG" icon={<PieChart size={18} />}>
          <ResponsiveContainer width="100%" height="100%">
            <RePieChart>
              <Pie
                data={categoryPieData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={100}
                innerRadius={55}
                paddingAngle={5}
                cornerRadius={8}
              >
                {categoryPieData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} stroke="none" />
                ))}
              </Pie>
              <Tooltip
                contentStyle={TOOLTIP_STYLE}
                itemStyle={{ color: "#fff" }}
              />
              <Legend
                wrapperStyle={{ fontSize: 11 }}
                formatter={(v) => <span style={{ color: "#fff" }}>{v}</span>}
              />
            </RePieChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* RadialBar: sức khỏe */}
        <ChartCard title="PHÂN LOẠI SỨC KHỎE" icon={<Activity size={18} />}>
          <ResponsiveContainer width="100%" height="100%">
            <RadialBarChart
              cx="50%"
              cy="50%"
              innerRadius="20%"
              outerRadius="100%"
              data={healthRadialData}
              startAngle={90}
              endAngle={-270}
            >
              <PolarAngleAxis
                type="number"
                domain={[0, "dataMax"]}
                angleAxisId={0}
                tick={false}
              />
              <RadialBar
                dataKey="value"
                angleAxisId={0}
                cornerRadius={8}
                background={{ fill: "rgba(255,255,255,0.05)" }}
              />
              <Tooltip
                contentStyle={TOOLTIP_STYLE}
                itemStyle={{ color: "#fff" }}
                formatter={(value: any, name: any, props: any) => [
                  `${value} người (${props.payload.pct}%)`,
                  props.payload.name,
                ]}
              />
              <Legend
                wrapperStyle={{ fontSize: 11 }}
                formatter={(v, entry: any) => (
                  <span style={{ color: "#fff" }}>
                    {entry.payload?.name}: {entry.payload?.value}
                  </span>
                )}
              />
            </RadialBarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Pie: trình độ học vấn */}
        <ChartCard title="TRÌNH ĐỘ HỌC VẤN" icon={<BookOpen size={18} />}>
          <ResponsiveContainer width="100%" height="100%">
            <RePieChart>
              <Pie
                data={eduPieData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={100}
                paddingAngle={3}
                cornerRadius={6}
              >
                {eduPieData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} stroke="none" />
                ))}
              </Pie>
              <Tooltip
                contentStyle={TOOLTIP_STYLE}
                itemStyle={{ color: "#fff" }}
              />
              <Legend
                wrapperStyle={{ fontSize: 11 }}
                formatter={(v) => <span style={{ color: "#fff" }}>{v}</span>}
              />
            </RePieChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Bar: cấp bậc — full width */}
        <div className="lg:col-span-2">
          <ChartCard title="PHÂN BỐ CẤP BẬC" icon={<Award size={18} />}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={rankChartData}>
                {GRID}
                <XAxis dataKey="rank" tick={{ fill: "#fff", fontSize: 10 }} />
                <YAxis
                  tick={{ fill: "#fff", fontSize: 11 }}
                  allowDecimals={false}
                />
                <Tooltip
                  contentStyle={TOOLTIP_STYLE}
                  labelStyle={{ color: "#facc15" }}
                  itemStyle={{ color: "#fff" }}
                  cursor={{ fill: "rgba(255,255,255,0.08)" }}
                />
                <Bar
                  dataKey="count"
                  name="Số lượng"
                  fill="#ef4444"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>
      </div>

      {/* BẢNG CHI TIẾT — chỉ còn dân tộc & tôn giáo (không có chart) */}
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
  );
};

// ===== Shared components =====
const ChartCard = ({ title, icon, children }: any) => (
  <div className="bg-white/10 backdrop-blur-md p-6 rounded-[2.5rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)]">
    <h3 className="font-black text-sm uppercase text-yellow-400 tracking-widest mb-4 flex items-center gap-2 border-b border-white/10 pb-4">
      {icon} {title}
    </h3>
    <div className="h-72">{children}</div>
  </div>
);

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
      <p className="text-[10px] font-bold mt-2 text-white/70 uppercase tracking-wider">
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
      <span className="font-bold text-sm text-white capitalize">{label}</span>
      <span
        className={`font-black ${colors[color]} px-3 py-1 rounded-lg text-xs border`}
      >
        {count}
      </span>
    </div>
  );
};
