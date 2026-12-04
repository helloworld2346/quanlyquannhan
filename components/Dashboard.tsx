import React, { useMemo, useState } from "react";

import {
  PieChart as RePieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

import {
  Soldier,
  Evaluation,
  Classification,
  SoldierCategory,
  EvalPeriodType,
} from "../types";
import { Calendar } from "lucide-react";
import { buildFlatUnits, flattenUnitNames } from "../unitHelper";
import { UnitTreeSelect } from "./UnitTreeSelect";

export const Dashboard = ({ soldiers, evaluations, unitTree = [] }: any) => {
  const [filterUnit, setFilterUnit] = useState("ALL");
  const [filterCategory, setFilterCategory] = useState("ALL");
  const [selectedCategory, setSelectedCategory] =
    useState<Classification | null>(null);

  // --- BỘ LỌC THỜI GIAN MỚI ĐỒNG BỘ VỚI ĐÁNH GIÁ TƯ TƯỞNG ---
  const [periodType, setPeriodType] = useState<EvalPeriodType>("month");
  const [periodValue, setPeriodValue] = useState(new Date().getMonth() + 1);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1); // Dành riêng cho Tuần
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  const availableUnits = useMemo(
    () =>
      Array.from(
        new Set([
          ...flattenUnitNames(unitTree),
          ...soldiers.map((s: Soldier) => s.unit).filter(Boolean),
        ]),
      ),
    [soldiers, unitTree],
  );
  const flatUnits = useMemo(
    () => buildFlatUnits(unitTree, availableUnits),
    [unitTree, availableUnits],
  );
  const yearOptions = useMemo(
    () => Array.from({ length: 11 }, (_, i) => 2026 + i),
    [],
  );

  const handlePeriodTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const type = e.target.value as EvalPeriodType;
    setPeriodType(type);
    if (type === "week") {
      setPeriodValue(1);
      setSelectedMonth(new Date().getMonth() + 1);
    } else if (type === "month") setPeriodValue(new Date().getMonth() + 1);
    else if (type === "quarter")
      setPeriodValue(Math.floor(new Date().getMonth() / 3) + 1);
    else setPeriodValue(0);
  };

  const stats = useMemo(() => {
    const filteredSoldiers = soldiers.filter((s: any) => {
      const matchUnit = filterUnit === "ALL" || s.unit === filterUnit;
      const matchCategory =
        filterCategory === "ALL" || s.che_do === filterCategory;
      return matchUnit && matchCategory;
    });

    // Lọc theo thời gian mới
    const currentEvals = evaluations
      .filter((e: any) => {
        const matchBase =
          e.period_type === periodType &&
          Number(e.period_value) === Number(periodValue) &&
          Number(e.year) === Number(selectedYear);
        if (periodType === "week")
          return matchBase && Number(e.month) === Number(selectedMonth);
        return matchBase;
      })
      .filter((e: any) =>
        filteredSoldiers.some(
          (s: any) => String(s.id) === String(e.service_id),
        ),
      );

    const evalMap = new Map();
    currentEvals.forEach((e: any) =>
      evalMap.set(String(e.service_id), e.classification),
    );

    let countTot = 0,
      countKha = 0,
      countTB = 0,
      countYeu = 0;
    filteredSoldiers.forEach((s: any) => {
      const classification = evalMap.get(String(s.id)) || Classification.TOT;
      if (classification === Classification.TOT) countTot++;
      else if (classification === Classification.KHA) countKha++;
      else if (classification === Classification.TRUNG_BINH) countTB++;
      else if (classification === Classification.YEU) countYeu++;
    });

    return {
      tốt: countTot,
      khá: countKha,
      trungBình: countTB,
      yếu: countYeu,
      evalMap,
      filteredSoldiers,
    };
  }, [
    evaluations,
    soldiers,
    periodType,
    periodValue,
    selectedMonth,
    selectedYear,
    filterUnit,
    filterCategory,
  ]);

  // Pie: cơ cấu phân loại
  const pieData = useMemo(
    () =>
      [
        { name: "Tốt", value: stats.tốt, color: "#22c55e" },
        { name: "Khá", value: stats.khá, color: "#3b82f6" },
        { name: "Trung bình", value: stats.trungBình, color: "#facc15" },
        { name: "Yếu", value: stats.yếu, color: "#ef4444" },
      ].filter((d) => d.value > 0),
    [stats],
  );

  // Bar: phân loại theo đơn vị
  const unitChartData = useMemo(() => {
    const map: Record<string, Record<string, number>> = {};
    stats.filteredSoldiers.forEach((s: any) => {
      const u = s.unit || "Chưa rõ";
      const cls = stats.evalMap.get(String(s.id)) || Classification.TOT;
      if (!map[u]) map[u] = { Tốt: 0, Khá: 0, "Trung bình": 0, Yếu: 0 };
      const key =
        cls === Classification.TOT
          ? "Tốt"
          : cls === Classification.KHA
            ? "Khá"
            : cls === Classification.TRUNG_BINH
              ? "Trung bình"
              : "Yếu";
      map[u][key]++;
    });
    return Object.entries(map).map(([unit, v]) => ({ unit, ...v }));
  }, [stats]);

  const listToDisplay = useMemo(() => {
    if (!selectedCategory) return [];
    return stats.filteredSoldiers.filter((s: any) => {
      const currentClass =
        stats.evalMap.get(String(s.id)) || Classification.TOT;
      return currentClass === selectedCategory;
    });
  }, [selectedCategory, stats.filteredSoldiers, stats.evalMap]);

  return (
    <div className="space-y-8 animate-in fade-in duration-500 font-sans">
      {/* KHUNG MAIN CHÍNH - KÍNH MỜ */}
      <div className="bg-white/10 backdrop-blur-md p-10 rounded-[3rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)] transition-all relative z-20">
        {/* BỘ LỌC ĐƠN VỊ & ĐỐI TƯỢNG */}
        <div className="flex flex-wrap gap-4 mb-8 justify-end">
          <UnitTreeSelect
            units={flatUnits}
            value={filterUnit}
            onChange={setFilterUnit}
            allowAll
            allLabel="Đơn vị: Tất cả"
            className="w-full sm:w-[220px]"
          />
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="px-5 py-3 rounded-xl border border-white/20 bg-white/10 text-yellow-400 font-bold text-xs outline-none shadow-inner cursor-pointer hover:bg-black/60 transition-colors appearance-none"
          >
            <option value="ALL" className="bg-gray-900 text-white">
              Đối tượng: Tất cả
            </option>
            {Object.values(SoldierCategory).map((c) => (
              <option key={c} value={c} className="bg-gray-900 text-white">
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center mb-10 gap-6">
          <div>
            <h3 className="font-black text-yellow-400 uppercase text-3xl tracking-tighter leading-none drop-shadow-md">
              Bảng thống kê phân loại
            </h3>
            <p className="text-white font-bold text-xs mt-2 uppercase tracking-widest">
              Quân số hiển thị:{" "}
              <span className="text-yellow-400">
                {stats.filteredSoldiers.length}
              </span>{" "}
              đồng chí
            </p>
          </div>

          {/* LỌC THỜI GIAN MỚI */}
          <div className="flex gap-2 bg-white/10 p-2 rounded-2xl border border-white/20 font-black text-xs text-yellow-400 shadow-inner backdrop-blur-sm shrink-0">
            <Calendar className="w-5 h-5 ml-2 mt-2 opacity-80" />

            <select
              value={periodType}
              onChange={handlePeriodTypeChange}
              className="bg-transparent outline-none px-2 cursor-pointer hover:text-white transition-colors appearance-none"
            >
              <option value="week" className="bg-gray-900 text-white">
                Đánh giá Tuần
              </option>
              <option value="month" className="bg-gray-900 text-white">
                Đánh giá Tháng
              </option>
              <option value="quarter" className="bg-gray-900 text-white">
                Đánh giá Quý
              </option>
              <option value="year" className="bg-gray-900 text-white">
                Đánh giá Năm
              </option>
            </select>

            <div className="w-px bg-white/20 h-6 my-auto"></div>

            {periodType === "week" && (
              <>
                <select
                  value={periodValue}
                  onChange={(e) => setPeriodValue(Number(e.target.value))}
                  className="bg-transparent outline-none px-2 cursor-pointer hover:text-white transition-colors appearance-none"
                >
                  {[1, 2, 3, 4].map((w) => (
                    <option
                      key={w}
                      value={w}
                      className="bg-gray-900 text-white"
                    >
                      Tuần {w}
                    </option>
                  ))}
                </select>
                <div className="w-px bg-white/20 h-6 my-auto"></div>
                <select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(Number(e.target.value))}
                  className="bg-transparent outline-none px-2 cursor-pointer hover:text-white transition-colors appearance-none"
                >
                  {Array.from({ length: 12 }, (_, i) => (
                    <option
                      key={i + 1}
                      value={i + 1}
                      className="bg-gray-900 text-white"
                    >
                      Tháng {i + 1}
                    </option>
                  ))}
                </select>
              </>
            )}

            {periodType === "month" && (
              <select
                value={periodValue}
                onChange={(e) => setPeriodValue(Number(e.target.value))}
                className="bg-transparent outline-none px-2 cursor-pointer hover:text-white transition-colors appearance-none"
              >
                {Array.from({ length: 12 }, (_, i) => (
                  <option
                    key={i + 1}
                    value={i + 1}
                    className="bg-gray-900 text-white"
                  >
                    Tháng {i + 1}
                  </option>
                ))}
              </select>
            )}

            {periodType === "quarter" && (
              <select
                value={periodValue}
                onChange={(e) => setPeriodValue(Number(e.target.value))}
                className="bg-transparent outline-none px-2 cursor-pointer hover:text-white transition-colors appearance-none"
              >
                {[1, 2, 3, 4].map((q) => (
                  <option key={q} value={q} className="bg-gray-900 text-white">
                    Quý {["I", "II", "III", "IV"][q - 1]}
                  </option>
                ))}
              </select>
            )}

            <div className="w-px bg-white/20 h-6 my-auto"></div>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="bg-transparent outline-none px-2 cursor-pointer hover:text-white transition-colors appearance-none pr-4"
            >
              {yearOptions.map((y) => (
                <option key={y} value={y} className="bg-gray-900 text-white">
                  Năm {y}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* BIỂU ĐỒ PHÂN LOẠI */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-10">
          <div className="bg-white/5 p-6 rounded-[2rem] border border-white/10">
            <h4 className="font-black text-yellow-400 uppercase text-xs tracking-widest mb-4">
              Cơ cấu phân loại
            </h4>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <RePieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    innerRadius={55}
                    paddingAngle={5}
                    cornerRadius={8}
                  >
                    {pieData.map((e) => (
                      <Cell key={e.name} fill={e.color} stroke="none" />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#18181b",
                      border: "1px solid rgba(255,255,255,0.2)",
                      borderRadius: 12,
                      fontSize: 12,
                    }}
                    itemStyle={{ color: "#fff" }}
                  />
                  <Legend
                    wrapperStyle={{ fontSize: 11 }}
                    formatter={(v) => (
                      <span style={{ color: "#fff" }}>{v}</span>
                    )}
                  />
                </RePieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white/5 p-6 rounded-[2rem] border border-white/10">
            <h4 className="font-black text-yellow-400 uppercase text-xs tracking-widest mb-4">
              Phân loại theo đơn vị
            </h4>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={unitChartData}
                  layout="vertical"
                  margin={{ left: 20, right: 20 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="rgba(255,255,255,0.1)"
                  />
                  <XAxis
                    type="number"
                    tick={{ fill: "#fff", fontSize: 11 }}
                    allowDecimals={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="unit"
                    width={130}
                    tick={{ fill: "#fff", fontSize: 11 }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#18181b",
                      border: "1px solid rgba(255,255,255,0.2)",
                      borderRadius: 12,
                      fontSize: 12,
                    }}
                    itemStyle={{ color: "#fff" }}
                    cursor={{ fill: "rgba(255,255,255,0.08)" }}
                  />
                  <Legend
                    wrapperStyle={{ fontSize: 11 }}
                    formatter={(v) => (
                      <span style={{ color: "#fff" }}>{v}</span>
                    )}
                  />
                  <Bar dataKey="Tốt" stackId="a" fill="#22c55e" />
                  <Bar dataKey="Khá" stackId="a" fill="#3b82f6" />
                  <Bar dataKey="Trung bình" stackId="a" fill="#facc15" />
                  <Bar
                    dataKey="Yếu"
                    stackId="a"
                    fill="#ef4444"
                    radius={[0, 6, 6, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* DANH SÁCH HIỂN THỊ DƯỚI DẠNG KÍNH */}
      {selectedCategory && (
        <div className="bg-white/10 backdrop-blur-md p-8 rounded-[3rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)] animate-in slide-in-from-top-4 duration-300">
          <div className="flex justify-between items-center mb-6">
            <h4 className="font-black text-yellow-400 uppercase text-lg tracking-tighter drop-shadow-md">
              Danh sách phân loại:{" "}
              <span className="text-white">{selectedCategory}</span>
            </h4>
            <button
              onClick={() => setSelectedCategory(null)}
              className="text-white hover:text-yellow-400 font-bold text-xs uppercase tracking-widest transition-colors bg-white/5 px-4 py-2 rounded-lg border border-white/10 hover:border-yellow-400/50"
            >
              Đóng danh sách
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-h-[300px] overflow-y-auto custom-scrollbar pr-2">
            {listToDisplay.length > 0 ? (
              listToDisplay.map((s: any) => (
                <div
                  key={s.id}
                  className="p-4 bg-black/30 border border-white/10 rounded-2xl flex items-center gap-4 transition-all hover:bg-black/50 hover:border-yellow-400/30 hover:shadow-lg group"
                >
                  <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center font-black text-yellow-400 border border-white/20 group-hover:border-yellow-400/50 transition-colors shadow-inner">
                    {s.fullname_birth.charAt(0)}
                  </div>
                  <div className="overflow-hidden">
                    <p className="font-black text-white uppercase text-xs truncate drop-shadow-sm">
                      {s.fullname_birth}
                    </p>
                    <p className="text-[10px] text-yellow-500/80 font-bold uppercase mt-0.5 truncate">
                      {s.unit || "---"} - {s.rank || ""}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full text-center text-white italic text-sm py-4">
                Không có dữ liệu phù hợp.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// Component thẻ số liệu
const StatCard = ({ label, value, active, onClick }: any) => (
  <button
    onClick={onClick}
    className={`p-8 rounded-[2.5rem] flex flex-col items-center justify-center transition-all duration-300 cursor-pointer w-full relative overflow-hidden ${
      active
        ? "bg-yellow-400/20 border-yellow-400/50 shadow-[0_0_20px_rgba(250,204,21,0.3)] backdrop-blur-md scale-[1.02]"
        : "bg-black/30 border-white/10 hover:bg-black/50 hover:border-white/30 backdrop-blur-sm shadow-inner hover:scale-[1.02]"
    } border`}
  >
    <div className="absolute inset-0 bg-gradient-to-tr from-white/5 to-transparent opacity-50 pointer-events-none"></div>

    <p
      className={`text-[10px] font-black uppercase tracking-[0.2em] mb-3 transition-colors drop-shadow-md z-10 ${active ? "text-yellow-300" : "text-white"}`}
    >
      {label}
    </p>
    <p
      className={`text-6xl font-black tracking-tighter transition-colors drop-shadow-lg z-10 ${active ? "text-yellow-400" : "text-white"}`}
    >
      {value}
    </p>
  </button>
);
