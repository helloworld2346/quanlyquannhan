import React, {
  useState,
  useMemo,
  useEffect,
  useCallback,
  useRef,
} from "react";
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
} from "recharts";
import {
  Soldier,
  Evaluation,
  Classification,
  SoldierCategory,
  EvalPeriodType,
} from "../types";
import {
  Calendar,
  Save,
  ListChecks,
  ShieldAlert,
  Users,
  X,
  Check,
  FileSpreadsheet,
  FileText,
  LayoutDashboard, ChevronDown,
} from "lucide-react";
import * as XLSX from "xlsx";
import {
  Document,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  WidthType,
  HeadingLevel,
  AlignmentType,
} from "docx";
import { saveAs } from "file-saver";
import { FLAG_LABELS } from "../constants";
import mammoth from "mammoth";
import { Dashboard } from "./Dashboard";

const REASON_GROUPS: Record<string, string> = {
  group1: "Nhóm 1: Nhận thức và chấp hành quan điểm đường lối của Đảng...",
  group2: "Nhóm 2: Chấp hành mệnh lệnh của cấp trên không nghiêm...",
  group3: "Nhóm 3: Động cơ phấn đấu rèn luyện kém...",
  group4: "Nhóm 4: Quan hệ xã hội phức tạp...",
  group5: "Nhóm 5: Có biểu hiện suy thoái về tư tưởng...",
  group6: "Nhóm 6: Vi phạm kỷ luật phải xử lý...",
};

const EvaluationRow = React.memo(
  ({ sol, currentEval, onUpdate, onOpenFlags }: any) => {
    const classification = currentEval?.classification || "";
    const isWeak = classification === Classification.YEU;
    const hasFlags =
      currentEval?.flags && Object.values(currentEval.flags).some(Boolean);

    const [localReason, setLocalReason] = useState(
      currentEval?.reason_detail || "",
    );

    useEffect(() => {
      setLocalReason(currentEval?.reason_detail || "");
    }, [currentEval?.reason_detail]);

    const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
      const newVal = e.target.value;
      onUpdate(sol.id, { classification: newVal || undefined });
      if (newVal === Classification.YEU) onOpenFlags(sol.id);
    };

    const handleBlur = () => {
      if (localReason !== (currentEval?.reason_detail || "")) {
        onUpdate(sol.id, { reason_detail: localReason });
      }
    };

    return (
      <tr className="hover:bg-white/5 transition-colors border-b border-white/10 last:border-0 group">
        <td className="px-8 py-4 align-middle">
          <div className="font-black text-white uppercase text-sm drop-shadow-sm">
            {sol.fullname_birth}
          </div>
          <div className="text-[10px] text-yellow-500/80 font-black tracking-widest">
            {sol.unit || "---"} - {sol.service_id || "Chưa có SH"}
          </div>
        </td>
        <td className="px-6 py-4 align-middle">
          <select
            value={classification}
            onChange={handleSelectChange}
            className={`text-xs font-black p-3 rounded-xl border outline-none w-full cursor-pointer transition-all shadow-sm appearance-none ${
              classification === Classification.TOT
                ? "text-green-400 bg-green-500/10 border-green-500/30"
                : classification === Classification.KHA
                  ? "text-blue-400 bg-blue-500/10 border-blue-500/30"
                  : classification === Classification.TRUNG_BINH
                    ? "text-amber-400 bg-amber-500/10 border-amber-500/30"
                    : classification === Classification.YEU
                      ? "text-red-400 bg-red-500/10 border-red-500/30"
                      : "text-white bg-white/5 border-white/20"
            }`}
          >
            <option value="" className="bg-gray-900 text-white">
              Chưa đánh giá
            </option>
            {Object.values(Classification).map((c) => (
              <option key={c} value={c} className="bg-gray-900 text-white">
                {c}
              </option>
            ))}
          </select>
        </td>
        <td className="px-6 py-4 text-center align-middle">
          <button
            onClick={() => onOpenFlags(sol.id)}
            className={`p-3 rounded-xl border transition-all active:scale-95 flex items-center justify-center mx-auto ${
              isWeak || hasFlags
                ? "bg-red-500/20 text-red-400 border-red-500/50 font-bold shadow-[0_0_15px_rgba(239,68,68,0.4)]"
                : "bg-white/10 text-white border-white/20 hover:border-red-400/50 hover:text-red-400"
            }`}
          >
            <ListChecks size={20} />
            {(isWeak || hasFlags) && (
              <span className="ml-2 text-[10px]">Chi tiết</span>
            )}
          </button>
        </td>
        <td className="px-6 py-4 align-middle">
          <input
            type="text"
            value={localReason}
            onChange={(e) => setLocalReason(e.target.value)}
            onBlur={handleBlur}
            className="w-full text-xs font-bold border border-white/20 bg-white/10 text-white rounded-xl p-3 outline-none focus:border-yellow-400 transition-colors placeholder-gray-500"
            placeholder={
              isWeak ? "Nhập chi tiết vi phạm..." : "Ghi chú thêm..."
            }
          />
        </td>
      </tr>
    );
  },
);

const CompareSubTab = ({
  soldiers,
  evaluations,
  periodType,
  periodValue,
  selectedMonth,
  selectedYear,
}: any) => {
  const [refValue, setRefValue] = useState(() => {
    if (periodType === "week")
      return selectedMonth === 1 ? 12 : selectedMonth - 1;
    return periodValue === 1 ? 12 : periodValue - 1;
  });
  const [refYear, setRefYear] = useState(() => {
    if (periodType === "week")
      return selectedMonth === 1 ? selectedYear - 1 : selectedYear;
    if (periodType === "year") return selectedYear - 1;
    return periodValue === 1 ? selectedYear - 1 : selectedYear;
  });
  const [refWeekValue, setRefWeekValue] = useState(() => {
    return periodType === "week"
      ? periodValue === 1
        ? 4
        : periodValue - 1
      : 1;
  });

  const yearOptions = useMemo(
    () => Array.from({ length: 11 }, (_, i) => 2026 + i),
    [],
  );

  const evalsA = useMemo(() => {
    const map: Record<string, any> = {};
    evaluations.forEach((e: any) => {
      const matchBase =
        e.period_type === periodType &&
        Number(e.period_value) === Number(periodValue) &&
        Number(e.year) === Number(selectedYear);
      const matchWeek =
        periodType !== "week" || Number(e.month) === Number(selectedMonth);
      if (matchBase && matchWeek) {
        map[e.service_id] = e;
      }
    });
    return map;
  }, [evaluations, periodType, periodValue, selectedMonth, selectedYear]);

  const evalsB = useMemo(() => {
    const map: Record<string, any> = {};
    evaluations.forEach((e: any) => {
      const matchBase =
        e.period_type === periodType &&
        Number(e.period_value) ===
          Number(periodType === "week" ? refWeekValue : refValue) &&
        Number(e.year) === Number(refYear);
      const matchWeek =
        periodType !== "week" || Number(e.month) === Number(refValue);
      if (matchBase && matchWeek) {
        map[e.service_id] = e;
      }
    });
    return map;
  }, [evaluations, periodType, refValue, refYear, refWeekValue]);

  const activeSoldiers = useMemo(
    () => soldiers.filter((s: any) => !s.isDemobilized),
    [soldiers],
  );

  const stats = useMemo(() => {
    let totA = 0,
      khaA = 0,
      tbA = 0,
      yeuA = 0;
    let totB = 0,
      khaB = 0,
      tbB = 0,
      yeuB = 0;

    activeSoldiers.forEach((s: any) => {
      const classA = evalsA[s.id]?.classification || Classification.TOT;
      const classB = evalsB[s.id]?.classification || Classification.TOT;

      if (classA === Classification.TOT) totA++;
      else if (classA === Classification.KHA) khaA++;
      else if (classA === Classification.TRUNG_BINH) tbA++;
      else if (classA === Classification.YEU) yeuA++;

      if (classB === Classification.TOT) totB++;
      else if (classB === Classification.KHA) khaB++;
      else if (classB === Classification.TRUNG_BINH) tbB++;
      else if (classB === Classification.YEU) yeuB++;
    });

    const total = activeSoldiers.length;
    return { totA, khaA, tbA, yeuA, totB, khaB, tbB, yeuB, total };
  }, [activeSoldiers, evalsA, evalsB]);

  // Data biểu đồ so sánh 2 chu kỳ
  const compareChartData = useMemo(
    () => [
      { name: "Tốt", A: stats.totA, B: stats.totB },
      { name: "Khá", A: stats.khaA, B: stats.khaB },
      { name: "Trung bình", A: stats.tbA, B: stats.tbB },
      { name: "Yếu", A: stats.yeuA, B: stats.yeuB },
    ],
    [stats],
  );

  // Data pie cơ cấu chu kỳ hiện tại (A)
  const pieDataA = useMemo(
    () =>
      [
        { name: "Tốt", value: stats.totA, color: "#22c55e" },
        { name: "Khá", value: stats.khaA, color: "#3b82f6" },
        { name: "Trung bình", value: stats.tbA, color: "#facc15" },
        { name: "Yếu", value: stats.yeuA, color: "#ef4444" },
      ].filter((d) => d.value > 0),
    [stats],
  );

  const fluctuations = useMemo(() => {
    const list: any[] = [];
    activeSoldiers.forEach((s: any) => {
      const classA = evalsA[s.id]?.classification || Classification.TOT;
      const classB = evalsB[s.id]?.classification || Classification.TOT;

      if (classA !== classB) {
        list.push({
          soldier: s,
          classB,
          classA,
          evalA: evalsA[s.id],
        });
      }
    });
    return list;
  }, [activeSoldiers, evalsA, evalsB]);

  const getPeriodTitle = (
    type: string,
    val: number,
    mth: number,
    yr: number,
  ) => {
    if (type === "week") return `Tuần ${val} Tháng ${mth} Năm ${yr}`;
    if (type === "month") return `Tháng ${val} Năm ${yr}`;
    if (type === "quarter")
      return val === 4
        ? `Cả năm ${yr}`
        : `Quý ${["I", "II", "III"][val - 1]} Năm ${yr}`;
    return `Năm ${yr}`;
  };

  const titleA = getPeriodTitle(
    periodType,
    periodValue,
    selectedMonth,
    selectedYear,
  );
  const titleB = getPeriodTitle(
    periodType,
    periodType === "week" ? refWeekValue : refValue,
    refValue,
    refYear,
  );

  return (
    <div className="space-y-6">
      <div className="bg-white/10 backdrop-blur-md p-6 rounded-3xl border border-white/20 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h4 className="text-sm font-black text-yellow-400 uppercase tracking-wider">
            Chọn Chu kỳ đối chiếu (B)
          </h4>
          <p className="text-[10px] text-white font-bold mt-1">
            Đang đối chiếu:{" "}
            <span className="text-white font-black">{titleA}</span> (Chu kỳ A)
            so với <span className="text-yellow-400 font-black">{titleB}</span>{" "}
            (Chu kỳ B)
          </p>
        </div>

        <div className="flex flex-wrap gap-2 bg-white/10 p-2 rounded-2xl border border-white/20 font-black text-xs text-yellow-400">
          <Calendar className="w-5 h-5 ml-2 mt-2 opacity-80" />

          {periodType === "week" && (
            <>
              <select
                value={refWeekValue}
                onChange={(e) => setRefWeekValue(Number(e.target.value))}
                className="bg-transparent outline-none px-2 cursor-pointer hover:text-white transition-colors appearance-none"
              >
                {[1, 2, 3, 4].map((w) => (
                  <option key={w} value={w} className="bg-gray-900 text-white">
                    Tuần {w}
                  </option>
                ))}
              </select>
              <div className="w-px bg-white/20 h-6 my-auto"></div>
              <select
                value={refValue}
                onChange={(e) => setRefValue(Number(e.target.value))}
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
              value={refValue}
              onChange={(e) => setRefValue(Number(e.target.value))}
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
              value={refValue}
              onChange={(e) => setRefValue(Number(e.target.value))}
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
            value={refYear}
            onChange={(e) => setRefYear(Number(e.target.value))}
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

      <div className="bg-white/10 backdrop-blur-md p-6 rounded-[2.5rem] border border-white/20 shadow-lg overflow-x-auto">
        <h4 className="font-black text-yellow-400 uppercase text-xs tracking-widest mb-4">
          I. BẢNG THỐNG KÊ TỶ LỆ SO SÁNH
        </h4>
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-white/10 text-[10px] text-white uppercase tracking-widest">
              <th className="py-3 px-4">PHÂN LOẠI</th>
              <th className="py-3 px-4 text-center">{titleA} (A)</th>
              <th className="py-3 px-4 text-center">{titleB} (B)</th>
              <th className="py-3 px-4 text-center">BIẾN ĐỘNG (SỐ LƯỢNG)</th>
              <th className="py-3 px-4 text-center">BIẾN ĐỘNG (TỶ LỆ %)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10 font-bold text-white text-sm">
            {[
              {
                label: "TỐT",
                valA: stats.totA,
                valB: stats.totB,
                color: "text-green-400",
              },
              {
                label: "KHÁ",
                valA: stats.khaA,
                valB: stats.khaB,
                color: "text-blue-400",
              },
              {
                label: "TRUNG BÌNH",
                valA: stats.tbA,
                valB: stats.tbB,
                color: "text-amber-400",
              },
              {
                label: "YẾU",
                valA: stats.yeuA,
                valB: stats.yeuB,
                color: "text-red-400",
              },
            ].map((row) => {
              const diffCount = row.valA - row.valB;
              const pctA = stats.total > 0 ? (row.valA / stats.total) * 100 : 0;
              const pctB = stats.total > 0 ? (row.valB / stats.total) * 100 : 0;
              const diffPct = pctA - pctB;

              return (
                <tr
                  key={row.label}
                  className="hover:bg-white/5 transition-colors"
                >
                  <td className={`py-4 px-4 font-black ${row.color}`}>
                    {row.label}
                  </td>
                  <td className="py-4 px-4 text-center">
                    {row.valA} đ/c ({pctA.toFixed(1)}%)
                  </td>
                  <td className="py-4 px-4 text-center">
                    {row.valB} đ/c ({pctB.toFixed(1)}%)
                  </td>
                  <td
                    className={`py-4 px-4 text-center font-black ${diffCount > 0 ? "text-green-400" : diffCount < 0 ? "text-red-400" : "text-white"}`}
                  >
                    {diffCount > 0
                      ? `+${diffCount}`
                      : diffCount === 0
                        ? "0"
                        : diffCount}
                  </td>
                  <td
                    className={`py-4 px-4 text-center font-black ${diffPct > 0 ? "text-green-400" : diffPct < 0 ? "text-red-400" : "text-white"}`}
                  >
                    {diffPct > 0
                      ? `+${diffPct.toFixed(1)}%`
                      : diffPct === 0
                        ? "0.0%"
                        : `${diffPct.toFixed(1)}%`}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* BIỂU ĐỒ SO SÁNH */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Grouped bar: A vs B theo xếp loại */}
        <div className="bg-white/10 backdrop-blur-md p-6 rounded-[2.5rem] border border-white/20 shadow-lg">
          <h4 className="font-black text-yellow-400 uppercase text-xs tracking-widest mb-4">
            SO SÁNH XẾP LOẠI 2 CHU KỲ
          </h4>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={compareChartData}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(255,255,255,0.1)"
                />
                <XAxis dataKey="name" tick={{ fill: "#fff", fontSize: 11 }} />
                <YAxis
                  tick={{ fill: "#fff", fontSize: 11 }}
                  allowDecimals={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#18181b",
                    border: "1px solid rgba(255,255,255,0.2)",
                    borderRadius: 12,
                    fontSize: 12,
                  }}
                  labelStyle={{ color: "#facc15" }}
                  itemStyle={{ color: "#fff" }}
                  cursor={{ fill: "rgba(255,255,255,0.08)" }}
                />
                <Legend
                  wrapperStyle={{ fontSize: 11 }}
                  formatter={(v) => <span style={{ color: "#fff" }}>{v}</span>}
                />
                <Bar
                  dataKey="A"
                  name={`A: ${titleA}`}
                  fill="#facc15"
                  radius={[6, 6, 0, 0]}
                />
                <Bar
                  dataKey="B"
                  name={`B: ${titleB}`}
                  fill="#3b82f6"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie: cơ cấu xếp loại chu kỳ A */}
        <div className="bg-white/10 backdrop-blur-md p-6 rounded-[2.5rem] border border-white/20 shadow-lg">
          <h4 className="font-black text-yellow-400 uppercase text-xs tracking-widest mb-4">
            CƠ CẤU XẾP LOẠI — {titleA}
          </h4>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <RePieChart>
                <Pie
                  data={pieDataA}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  innerRadius={55}
                  paddingAngle={5}
                  cornerRadius={8}
                >
                  {pieDataA.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} stroke="none" />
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
                  formatter={(v) => <span style={{ color: "#fff" }}>{v}</span>}
                />
              </RePieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="bg-white/10 backdrop-blur-md p-6 rounded-[2.5rem] border border-white/20 shadow-lg">
        <h4 className="font-black text-yellow-400 uppercase text-xs tracking-widest mb-4">
          II. DANH SÁCH CHI TIẾT BIẾN ĐỘNG ({fluctuations.length} ĐỒNG CHÍ)
        </h4>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-white/10 text-[10px] text-white uppercase tracking-widest">
                <th className="py-3 px-4">QUÂN NHÂN</th>
                <th className="py-3 px-4 text-center">PHÂN LOẠI CŨ (B)</th>
                <th className="py-3 px-4 text-center">PHÂN LOẠI MỚI (A)</th>
                <th className="py-3 px-4 text-center">CHIỀU HƯỚNG</th>
                <th className="py-3 px-4">LÝ DO TĂNG / GIẢM</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10 font-bold text-white text-xs md:text-sm">
              {fluctuations.map((item, index) => {
                const getOrder = (cls: any) => {
                  if (cls === Classification.TOT) return 4;
                  if (cls === Classification.KHA) return 3;
                  if (cls === Classification.TRUNG_BINH) return 2;
                  return 1;
                };

                const orderA = getOrder(item.classA);
                const orderB = getOrder(item.classB);
                const direction = orderA > orderB ? "up" : "down";

                const classColors: Record<string, string> = {
                  [Classification.TOT]:
                    "text-green-400 bg-green-500/10 border-green-500/30",
                  [Classification.KHA]:
                    "text-blue-400 bg-blue-500/10 border-blue-500/30",
                  [Classification.TRUNG_BINH]:
                    "text-amber-400 bg-amber-500/10 border-amber-500/30",
                  [Classification.YEU]:
                    "text-red-400 bg-red-500/10 border-red-500/30",
                };

                return (
                  <tr
                    key={item.soldier.id}
                    className="hover:bg-white/5 transition-colors"
                  >
                    <td className="py-4 px-4">
                      <div className="font-black text-white uppercase">
                        {item.soldier.fullname_birth}
                      </div>
                      <div className="text-[10px] text-yellow-500/80 font-bold mt-0.5">
                        {item.soldier.unit} - {item.soldier.rank}
                      </div>
                    </td>
                    <td className="py-4 px-4 text-center">
                      <span
                        className={`px-3 py-1.5 rounded-lg border text-xs font-black ${classColors[item.classB]}`}
                      >
                        {item.classB}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-center">
                      <span
                        className={`px-3 py-1.5 rounded-lg border text-xs font-black ${classColors[item.classA]}`}
                      >
                        {item.classA}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-center">
                      {direction === "up" ? (
                        <span className="text-green-400 bg-green-500/10 border border-green-500/30 px-3 py-1.5 rounded-lg text-xs font-black inline-flex items-center gap-1">
                          📈 Tiến bộ
                        </span>
                      ) : (
                        <span className="text-red-400 bg-red-500/10 border border-red-500/30 px-3 py-1.5 rounded-lg text-xs font-black inline-flex items-center gap-1">
                          📉 Giảm sút
                        </span>
                      )}
                    </td>
                    <td
                      className="py-4 px-4 max-w-xs truncate"
                      title={item.evalA?.reason_detail || ""}
                    >
                      {item.evalA?.reason_detail || (
                        <span className="text-white italic">
                          Chưa cập nhật lý do
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
              {fluctuations.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="py-8 px-4 text-center text-white italic"
                  >
                    Không có biến động phân loại tư tưởng giữa hai chu kỳ này.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export const EvaluationModule = ({
  soldiers,
  setSoldiers,
  evaluations,
  setEvaluations,
}: any) => {
  const [activeSubTab, setActiveSubTab] = useState<
    "all" | "weak" | "compare" | "dashboard"
  >("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterUnit, setFilterUnit] = useState("ALL");
  const [filterCategory, setFilterCategory] = useState("ALL");

  const [periodType, setPeriodType] = useState<EvalPeriodType>("week");
  const [periodValue, setPeriodValue] = useState(1);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  const [modalUserId, setModalUserId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImportWord = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const arrayBuffer = evt.target?.result as ArrayBuffer;
        const result = await mammoth.convertToHtml({ arrayBuffer });
        const html = result.value;

        const parser = new DOMParser();
        const doc = parser.parseFromString(html, "text/html");

        let docPeriodType = periodType;
        let docPeriodValue = periodValue;
        let docSelectedMonth = selectedMonth;
        let docSelectedYear = selectedYear;

        const paragraphs = Array.from(
          doc.querySelectorAll("p, h1, h2, h3, tr, td"),
        );
        for (const p of paragraphs) {
          const text = p.textContent?.trim() || "";

          const weekMatch = text.match(
            /TUẦN\s+(\d+)\s+THÁNG\s+(\d+)\s+NĂM\s+(\d+)/i,
          );
          if (weekMatch) {
            docPeriodType = "week";
            docPeriodValue = Number(weekMatch[1]);
            docSelectedMonth = Number(weekMatch[2]);
            docSelectedYear = Number(weekMatch[3]);
            break;
          }

          const monthMatch = text.match(/THÁNG\s+(\d+)\s+NĂM\s+(\d+)/i);
          if (monthMatch && !text.includes("TUẦN")) {
            docPeriodType = "month";
            docPeriodValue = Number(monthMatch[1]);
            docSelectedYear = Number(monthMatch[2]);
            break;
          }

          const quarterMatch = text.match(/QUÝ\s+(I|II|III|IV)\s+NĂM\s+(\d+)/i);
          if (quarterMatch) {
            docPeriodType = "quarter";
            const roman = quarterMatch[1].toUpperCase();
            docPeriodValue =
              roman === "I" ? 1 : roman === "II" ? 2 : roman === "III" ? 3 : 4;
            docSelectedYear = Number(quarterMatch[2]);
            break;
          }

          const yearMatch = text.match(/NĂM\s+(\d+)/i);
          if (
            yearMatch &&
            !text.includes("THÁNG") &&
            !text.includes("QUÝ") &&
            !text.includes("TUẦN") &&
            !text.includes("CỘNG HÒA")
          ) {
            docPeriodType = "year";
            docPeriodValue = 0;
            docSelectedYear = Number(yearMatch[1]);
            break;
          }
        }

        const table = doc.querySelector("table");
        if (!table) {
          alert("Không tìm thấy bảng dữ liệu trong tệp Word!");
          return;
        }

        const rows = Array.from(table.querySelectorAll("tr"));
        if (rows.length < 3) {
          alert("Bảng dữ liệu trong tệp Word không đúng định dạng!");
          return;
        }

        const dataRows = rows.filter((row) => {
          const cells = Array.from(row.querySelectorAll("td, th"));
          if (cells.length === 0) return false;
          const firstCellText = cells[0].textContent || "";
          if (
            firstCellText.includes("HỌ VÀ TÊN") ||
            firstCellText.includes("CỘNG HÒA") ||
            firstCellText.includes("BÁO CÁO")
          )
            return false;
          if (
            cells.some((c) => {
              const t = c.textContent?.trim() || "";
              return t === "TỐT" || t === "KHÁ" || t === "TB" || t === "YẾU";
            })
          )
            return false;
          return true;
        });

        if (dataRows.length === 0) {
          alert("Không tìm thấy dòng dữ liệu quân nhân nào trong bảng!");
          return;
        }

        if (docSelectedYear >= 2026 && docSelectedYear <= 2036) {
          setPeriodType(docPeriodType);
          setPeriodValue(docPeriodValue);
          if (docPeriodType === "week") setSelectedMonth(docSelectedMonth);
          setSelectedYear(docSelectedYear);
        }

        let updatedSoldiersCount = 0;
        let updatedEvalsCount = 0;

        const evalsToUpdate: any[] = [];
        const soldiersToUpdate: any[] = [];
        const newSoldiersList: any[] = [];

        dataRows.forEach((row, rowIndex) => {
          const cells = Array.from(row.querySelectorAll("td"));
          if (cells.length < 12) return;

          const getCellLines = (cell: HTMLTableCellElement) => {
            const pTexts = Array.from(cell.querySelectorAll("p")).map(
              (p) => p.textContent?.trim() || "",
            );
            if (pTexts.length > 0) return pTexts;
            return (cell.textContent?.split("\n") || [])
              .map((l) => l.trim())
              .filter(Boolean);
          };

          const getPositionAndUnit = (cell: HTMLTableCellElement) => {
            let lines = Array.from(cell.querySelectorAll("p")).map(
              (p) => p.textContent?.trim() || "",
            );
            if (lines.length === 0) {
              lines = (cell.textContent?.split("\n") || []).map((l) =>
                l.trim(),
              );
            }

            const nonEmpty = lines.filter(Boolean);
            if (nonEmpty.length === 1) {
              const text = nonEmpty[0];
              const lower = text.toLowerCase();
              if (
                lower.includes("đại đội") ||
                lower.includes("trung đội") ||
                lower.includes("tiểu đoàn") ||
                lower.includes("lữ đoàn") ||
                lower.includes("phòng") ||
                lower.includes("ban") ||
                lower.includes("đội") ||
                lower.includes("công binh") ||
                lower.match(/\bđ\d+\b/)
              ) {
                return { position: "", unit: text };
              } else {
                return { position: text, unit: "" };
              }
            }

            const position = lines[0] || "";
            const unit = lines[1] || "";
            return { position, unit };
          };

          const col0Lines = getCellLines(cells[0]);
          const fullname = col0Lines[0] || "";
          const rank = col0Lines[1] || "";

          const { position, unit } = getPositionAndUnit(cells[1]);

          const col2Lines = getCellLines(cells[2]);
          const dob = col2Lines[0] || "";
          const citizen_id = col2Lines[1] || "";

          const col3Lines = getCellLines(cells[3]);
          const ethnicity = col3Lines[0] || "";
          const religion = col3Lines[1] || "";

          const col4Lines = getCellLines(cells[4]);
          const native_place = col4Lines[0] || "";
          const edu_general = col4Lines[1] || "";

          const family_background = cells[5].textContent?.trim() || "";

          const col6Lines = getCellLines(cells[6]);
          const phone = col6Lines[0] || "";
          const emergency_contact = col6Lines[1] || "";

          const cell7 = cells[7].textContent?.trim() || "";
          const cell8 = cells[8].textContent?.trim() || "";
          const cell9 = cells[9].textContent?.trim() || "";
          const cell10 = cells[10].textContent?.trim() || "";

          let classification: Classification | undefined = undefined;
          if (cell7.toUpperCase() === "X" || cell7 === "x")
            classification = Classification.TOT;
          else if (cell8.toUpperCase() === "X" || cell8 === "x")
            classification = Classification.KHA;
          else if (cell9.toUpperCase() === "X" || cell9 === "x")
            classification = Classification.TRUNG_BINH;
          else if (cell10.toUpperCase() === "X" || cell10 === "x")
            classification = Classification.YEU;

          const noteText = cells[11].textContent?.trim() || "";

          const noteLines = noteText
            .split("\n")
            .map((l) => l.trim())
            .filter(Boolean);
          const flags: Record<string, boolean> = {};
          const details: string[] = [];

          noteLines.forEach((line) => {
            let isFlag = false;
            for (const [key, label] of Object.entries(REASON_GROUPS)) {
              if (
                line.includes(label) ||
                line.toLowerCase().includes(key.toLowerCase()) ||
                (key.startsWith("group") &&
                  line.toLowerCase().includes(`nhóm ${key.slice(5)}`))
              ) {
                flags[key] = true;
                isFlag = true;
                break;
              }
            }
            if (!isFlag) {
              for (const [key, label] of Object.entries(FLAG_LABELS)) {
                if (line.includes(label)) {
                  flags[key] = true;
                  isFlag = true;
                  break;
                }
              }
            }
            if (!isFlag) {
              details.push(line);
            }
          });
          const reason_detail = details.join("\n");

          let matchedSoldier = soldiers.find(
            (s: any) =>
              (s.fullname_birth?.toLowerCase().trim() ===
                fullname.toLowerCase().trim() ||
                s.fullname_used?.toLowerCase().trim() ===
                  fullname.toLowerCase().trim()) &&
              s.unit?.toLowerCase().trim() === unit.toLowerCase().trim(),
          );

          if (!matchedSoldier) {
            matchedSoldier = soldiers.find(
              (s: any) =>
                s.fullname_birth?.toLowerCase().trim() ===
                  fullname.toLowerCase().trim() ||
                s.fullname_used?.toLowerCase().trim() ===
                  fullname.toLowerCase().trim(),
            );
          }

          let targetSoldierId = "";
          if (matchedSoldier) {
            targetSoldierId = matchedSoldier.id;
            soldiersToUpdate.push({
              ...matchedSoldier,
              rank: rank || matchedSoldier.rank,
              position: position || matchedSoldier.position,
              unit: unit || matchedSoldier.unit,
              dob: dob || matchedSoldier.dob,
              citizen_id: citizen_id || matchedSoldier.citizen_id,
              ethnicity: ethnicity || matchedSoldier.ethnicity,
              religion: religion || matchedSoldier.religion,
              native_place: native_place || matchedSoldier.native_place,
              edu_general: edu_general || matchedSoldier.edu_general,
              family_background:
                family_background || matchedSoldier.family_background,
              phone: phone || matchedSoldier.phone,
              emergency_contact:
                emergency_contact || matchedSoldier.emergency_contact,
            });
            updatedSoldiersCount++;
          } else {
            targetSoldierId =
              Date.now().toString() +
              "_" +
              rowIndex +
              "_" +
              Math.random().toString(36).substr(2, 5);
            newSoldiersList.push({
              id: targetSoldierId,
              service_id: "",
              fullname_birth: fullname,
              fullname_used: fullname,
              unit: unit || "",
              che_do: SoldierCategory.SY_QUAN,
              rank: rank || "Binh nhì",
              position: position || "Chiến sĩ",
              dob,
              citizen_id,
              ethnicity,
              religion,
              native_place,
              edu_general,
              family_background,
              phone,
              emergency_contact,
              isDemobilized: false,
            });
          }

          const existingEval = evaluations.find(
            (e: any) =>
              String(e.service_id) === String(targetSoldierId) &&
              e.period_type === docPeriodType &&
              Number(e.period_value) === Number(docPeriodValue) &&
              Number(e.year) === Number(docSelectedYear) &&
              (docPeriodType === "week"
                ? Number(e.month) === Number(docSelectedMonth)
                : true),
          );

          let finalClassification = classification;
          if (finalClassification === undefined && existingEval) {
            finalClassification = existingEval.classification;
          }

          evalsToUpdate.push({
            service_id: targetSoldierId,
            year: Number(docSelectedYear),
            period_type: docPeriodType,
            period_value: Number(docPeriodValue),
            month:
              docPeriodType === "week" ? Number(docSelectedMonth) : undefined,
            classification: finalClassification,
            flags,
            reason_detail,
          });
          updatedEvalsCount++;
        });

        if (soldiersToUpdate.length > 0 || newSoldiersList.length > 0) {
          setSoldiers((prevSoldiers: any[]) => {
            let nextSoldiers = [...prevSoldiers];
            soldiersToUpdate.forEach((updated) => {
              const idx = nextSoldiers.findIndex((s) => s.id === updated.id);
              if (idx > -1) nextSoldiers[idx] = updated;
            });
            if (newSoldiersList.length > 0) {
              nextSoldiers = [...nextSoldiers, ...newSoldiersList];
            }
            return nextSoldiers;
          });
        }

        setEvaluations((prev: any[]) => {
          let nextEvals = [...prev];
          evalsToUpdate.forEach((item) => {
            const idx = nextEvals.findIndex((e) => {
              const matchBase =
                String(e.service_id) === String(item.service_id) &&
                e.period_type === item.period_type &&
                Number(e.period_value) === Number(item.period_value) &&
                Number(e.year) === Number(item.year);
              if (item.period_type === "week")
                return matchBase && Number(e.month) === Number(item.month);
              return matchBase;
            });

            if (idx > -1) {
              nextEvals[idx] = { ...nextEvals[idx], ...item };
            } else {
              nextEvals.push(item);
            }
          });
          return nextEvals;
        });

        alert(
          `NHẬP DỮ LIỆU TỪ TỆP WORD THÀNH CÔNG!\n\n- Chu kỳ phát hiện: ${docPeriodType === "week" ? `Tuần ${docPeriodValue} Tháng ${docSelectedMonth} Năm ${docSelectedYear}` : docPeriodType === "month" ? `Tháng ${docPeriodValue} Năm ${docSelectedYear}` : docPeriodType === "quarter" ? `Quý ${docPeriodValue} Năm ${docSelectedYear}` : `Năm ${docSelectedYear}`}\n- Đã cập nhật kết quả đánh giá: ${updatedEvalsCount} quân nhân.\n- Đã cập nhật hồ sơ quân nhân: ${updatedSoldiersCount} người.\n${newSoldiersList.length > 0 ? `- Đã tạo mới hồ sơ quân nhân: ${newSoldiersList.length} người (Chưa có sẵn trong hệ thống).` : ""}`,
        );
      } catch (err) {
        console.error(err);
        alert(
          "Lỗi đọc tệp Word. Vui lòng đảm bảo tệp Word được xuất ra từ hệ thống và có bảng đánh giá tư tưởng đúng định dạng.",
        );
      }

      if (fileInputRef.current) fileInputRef.current.value = "";
    };

    reader.readAsArrayBuffer(file);
  };

  const handleCopyFromPreviousPeriod = () => {
    let prevPeriodValue = periodValue;
    let prevMonth = selectedMonth;
    let prevYear = selectedYear;

    if (periodType === "week") {
      if (periodValue > 1) {
        prevPeriodValue = periodValue - 1;
      } else {
        prevPeriodValue = 4;
        if (selectedMonth > 1) {
          prevMonth = selectedMonth - 1;
        } else {
          prevMonth = 12;
          prevYear = selectedYear - 1;
        }
      }
    } else if (periodType === "month") {
      if (periodValue > 1) {
        prevPeriodValue = periodValue - 1;
      } else {
        prevPeriodValue = 12;
        prevYear = selectedYear - 1;
      }
    } else if (periodType === "quarter") {
      if (periodValue > 1) {
        prevPeriodValue = periodValue - 1;
      } else {
        prevPeriodValue = 4;
        prevYear = selectedYear - 1;
      }
    } else if (periodType === "year") {
      prevYear = selectedYear - 1;
    }

    const prevPeriodTitle =
      periodType === "week"
        ? `Tuần ${prevPeriodValue} Tháng ${prevMonth} Năm ${prevYear}`
        : periodType === "month"
          ? `Tháng ${prevPeriodValue} Năm ${prevYear}`
          : periodType === "quarter"
            ? `Quý ${prevPeriodValue} Năm ${prevYear}`
            : `Năm ${prevYear}`;

    const prevEvals = evaluations.filter((e: any) => {
      const matchBase =
        e.period_type === periodType &&
        Number(e.period_value) === Number(prevPeriodValue) &&
        Number(e.year) === Number(prevYear);
      if (periodType === "week")
        return matchBase && Number(e.month) === Number(prevMonth);
      return matchBase;
    });

    if (prevEvals.length === 0) {
      alert(
        `Không tìm thấy dữ liệu đánh giá của chu kỳ trước (${prevPeriodTitle}) để sao chép!`,
      );
      return;
    }

    if (
      !window.confirm(
        `Bạn có chắc chắn muốn sao chép toàn bộ kết quả đánh giá từ ${prevPeriodTitle} sang chu kỳ hiện tại không? (Chỉ ghi đè lên các quân nhân chưa được đánh giá hoặc đang ở mức phân loại mặc định chưa ghi chú)`,
      )
    ) {
      return;
    }

    setEvaluations((prev: any[]) => {
      let nextEvals = [...prev];

      prevEvals.forEach((prevEval: any) => {
        const curIdx = nextEvals.findIndex((e) => {
          const matchBase =
            String(e.service_id) === String(prevEval.service_id) &&
            e.period_type === periodType &&
            Number(e.period_value) === Number(periodValue) &&
            Number(e.year) === Number(selectedYear);
          if (periodType === "week")
            return matchBase && Number(e.month) === Number(selectedMonth);
          return matchBase;
        });

        const copiedItem = {
          ...prevEval,
          year: Number(selectedYear),
          period_value: Number(periodValue),
          month: periodType === "week" ? Number(selectedMonth) : undefined,
        };

        if (curIdx > -1) {
          const curEval = nextEvals[curIdx];
          const isDefault =
            curEval.classification === Classification.TOT &&
            (!curEval.reason_detail || curEval.reason_detail.trim() === "") &&
            (!curEval.flags || Object.values(curEval.flags).every((v) => !v));
          if (isDefault) {
            nextEvals[curIdx] = copiedItem;
          }
        } else {
          nextEvals.push(copiedItem);
        }
      });

      return nextEvals;
    });

    alert(
      `Sao chép dữ liệu đánh giá tư tưởng từ ${prevPeriodTitle} thành công!`,
    );
  };

  const availableUnits = useMemo(
    () =>
      Array.from(new Set(soldiers.map((s: Soldier) => s.unit).filter(Boolean))),
    [soldiers],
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

  const getPeriodTitle = () => {
    if (periodType === "week")
      return `TUẦN ${periodValue} THÁNG ${selectedMonth} NĂM ${selectedYear}`;
    if (periodType === "month")
      return `THÁNG ${periodValue} NĂM ${selectedYear}`;
    if (periodType === "quarter")
      return periodValue === 4
        ? `CẢ NĂM ${selectedYear}`
        : `QUÝ ${["I", "II", "III"][periodValue - 1]} NĂM ${selectedYear}`;
    return `NĂM ${selectedYear}`;
  };

  const currentPeriodEvalsMap = useMemo(() => {
    const map: Record<string, any> = {};
    evaluations.forEach((e: any) => {
      const matchBase =
        e.period_type === periodType &&
        Number(e.period_value) === Number(periodValue) &&
        Number(e.year) === Number(selectedYear);
      const matchWeek =
        periodType !== "week" || Number(e.month) === Number(selectedMonth);
      if (matchBase && matchWeek) {
        map[e.service_id] = e;
      }
    });
    return map;
  }, [evaluations, periodType, periodValue, selectedMonth, selectedYear]);

  const updateEval = useCallback(
    (uniqueId: string, updates: any) => {
      setEvaluations((prev: any[]) => {
        const idx = prev.findIndex((e: any) => {
          const matchBase =
            String(e.service_id) === String(uniqueId) &&
            e.period_type === periodType &&
            Number(e.period_value) === Number(periodValue) &&
            Number(e.year) === Number(selectedYear);
          if (periodType === "week")
            return matchBase && Number(e.month) === Number(selectedMonth);
          return matchBase;
        });

        if (idx > -1) {
          const newEvals = [...prev];
          newEvals[idx] = { ...newEvals[idx], ...updates };
          return newEvals;
        } else {
          const newItem = {
            service_id: uniqueId,
            year: Number(selectedYear),
            period_type: periodType,
            period_value: Number(periodValue),
            month: periodType === "week" ? Number(selectedMonth) : undefined,
            classification: Classification.TOT,
            flags: {},
            reason_detail: "",
            ...updates,
          };
          return [...prev, newItem];
        }
      });
    },
    [periodType, periodValue, selectedMonth, selectedYear, setEvaluations],
  );

  const soldiersList = useMemo(() => {
    return soldiers.filter((s: any) => {
      if (s.isDemobilized) return false;
      const matchUnit = filterUnit === "ALL" || s.unit === filterUnit;
      const matchCategory =
        filterCategory === "ALL" || s.che_do === filterCategory;

      const searchLower = searchTerm.toLowerCase();
      const matchSearch =
        searchTerm === "" ||
        s.fullname_birth?.toLowerCase().includes(searchLower) ||
        s.service_id?.toLowerCase().includes(searchLower);

      if (activeSubTab === "weak") {
        const ev = currentPeriodEvalsMap[s.id];
        return (
          matchUnit &&
          matchCategory &&
          matchSearch &&
          ev?.classification === Classification.YEU
        );
      }
      return matchUnit && matchCategory && matchSearch;
    });
  }, [
    soldiers,
    currentPeriodEvalsMap,
    activeSubTab,
    searchTerm,
    filterUnit,
    filterCategory,
  ]);

  const handleToggleReason = (flagKey: string) => {
    if (!modalUserId) return;
    const currentEval = currentPeriodEvalsMap[modalUserId];
    const currentFlags = currentEval?.flags || {};
    const newFlags = { ...currentFlags, [flagKey]: !currentFlags[flagKey] };
    updateEval(modalUserId, { flags: newFlags });
  };

  // --- NÂNG CẤP XUẤT EXCEL THEO MẪU MỚI NHẤT CỦA BẠN ---
  const handleExportExcel = () => {
    const timeTitle = getPeriodTitle();

    const exportData: any[] = [];
    exportData.push([`BÁO CÁO TÌNH HÌNH TƯ TƯỞNG QUÂN NHÂN - ${timeTitle}`]);
    exportData.push([]);

    // Dòng Header
    exportData.push([
      "HỌ VÀ TÊN\nCẤP BẬC",
      "CHỨC VỤ\nĐƠN VỊ",
      "NGÀY SINH\nCCCD",
      "DÂN TỘC\nTÔN GIÁO",
      "QUÊ QUÁN\nVĂN HOÁ",
      "HOÀN CẢNH\nGIA ĐÌNH",
      "SĐT CÁ NHÂN\nSĐT NGƯỜI THÂN",
      "PHÂN LOẠI TƯ TƯỞNG",
      "",
      "",
      "",
      "GHI CHÚ",
    ]);
    exportData.push([
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "TỐT",
      "KHÁ",
      "TB",
      "YẾU",
      "",
    ]);

    soldiersList.forEach((s: any) => {
      const ev = currentPeriodEvalsMap[s.id];
      const flagText = ev?.flags
        ? Object.entries(ev.flags)
            .filter(([k, v]) => v)
            .map(([k]) => REASON_GROUPS[k] || FLAG_LABELS[k] || k)
            .join("\n")
        : "";
      const note = [ev?.reason_detail, flagText].filter(Boolean).join("\n");
      const classification = ev?.classification || Classification.TOT;

      exportData.push([
        `${s.fullname_birth}\n${s.rank}`,
        `${s.position}\n${s.unit}`,
        `${s.dob}\n${s.citizen_id}`,
        `${s.ethnicity}\n${s.religion}`,
        `${s.native_place}\n${s.edu_general}`,
        s.family_background || "",
        `${s.phone || ""}\n${s.emergency_contact || ""}`,
        classification === Classification.TOT ? "X" : "",
        classification === Classification.KHA ? "X" : "",
        classification === Classification.TRUNG_BINH ? "X" : "",
        classification === Classification.YEU ? "X" : "",
        note,
      ]);
    });

    const ws = XLSX.utils.aoa_to_sheet(exportData);

    const merges: XLSX.Range[] = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: 11 } }, // Title
      { s: { r: 2, c: 7 }, e: { r: 2, c: 10 } }, // Phân loại tư tưởng
    ];
    [0, 1, 2, 3, 4, 5, 6, 11].forEach((col) => {
      merges.push({ s: { r: 2, c: col }, e: { r: 3, c: col } });
    });
    ws["!merges"] = merges;

    ws["!cols"] = [
      { wch: 20 },
      { wch: 20 },
      { wch: 15 },
      { wch: 15 },
      { wch: 20 },
      { wch: 20 },
      { wch: 20 },
      { wch: 5 },
      { wch: 5 },
      { wch: 5 },
      { wch: 5 },
      { wch: 30 },
    ];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "TuTuong");
    XLSX.writeFile(wb, `DanhGiaTuTuong_${timeTitle.replace(/ /g, "_")}.xlsx`);
  };

  // --- NÂNG CẤP XUẤT WORD THEO MẪU MỚI NHẤT CỦA BẠN ---
  const handleExportWord = async () => {
    const timeTitle = getPeriodTitle();

    const createHeaderCell = (
      text: string,
      rowSpan: number = 1,
      colSpan: number = 1,
    ) =>
      new TableCell({
        children: text.split("\n").map(
          (line) =>
            new Paragraph({
              text: line,
              alignment: AlignmentType.CENTER,
              style: "Heading",
            }),
        ),
        rowSpan,
        columnSpan: colSpan,
        shading: { fill: "E0E0E0" },
        verticalAlign: "center",
      });

    const tableRows = [
      new TableRow({
        children: [
          createHeaderCell("HỌ VÀ TÊN\nCẤP BẬC", 2),
          createHeaderCell("CHỨC VỤ\nĐƠN VỊ", 2),
          createHeaderCell("NGÀY SINH\nCCCD", 2),
          createHeaderCell("DÂN TỘC\nTÔN GIÁO", 2),
          createHeaderCell("QUÊ QUÁN\nVĂN HOÁ", 2),
          createHeaderCell("HOÀN CẢNH\nGIA ĐÌNH", 2),
          createHeaderCell("SĐT CÁ NHÂN\nSĐT NGƯỜI THÂN", 2),
          createHeaderCell("PHÂN LOẠI TƯ TƯỞNG", 1, 4),
          createHeaderCell("GHI CHÚ", 2),
        ],
      }),
      new TableRow({
        children: [
          createHeaderCell("TỐT"),
          createHeaderCell("KHÁ"),
          createHeaderCell("TB"),
          createHeaderCell("YẾU"),
        ],
      }),
    ];

    soldiersList.forEach((s: any) => {
      const ev = currentPeriodEvalsMap[s.id];
      const flagText = ev?.flags
        ? Object.entries(ev.flags)
            .filter(([k, v]) => v)
            .map(([k]) => REASON_GROUPS[k] || FLAG_LABELS[k] || k)
            .join("\n")
        : "";
      const note = [ev?.reason_detail, flagText].filter(Boolean).join("\n");
      const classification = ev?.classification || Classification.TOT;

      const createDataCell = (text: string) =>
        new TableCell({
          children: text.split("\n").map(
            (line) =>
              new Paragraph({
                text: line || "",
                alignment: AlignmentType.CENTER,
              }),
          ),
          verticalAlign: "center",
        });

      tableRows.push(
        new TableRow({
          children: [
            createDataCell(`${s.fullname_birth}\n${s.rank}`),
            createDataCell(`${s.position}\n${s.unit}`),
            createDataCell(`${s.dob}\n${s.citizen_id}`),
            createDataCell(`${s.ethnicity}\n${s.religion}`),
            createDataCell(`${s.native_place}\n${s.edu_general}`),
            createDataCell(s.family_background || ""),
            createDataCell(`${s.phone || ""}\n${s.emergency_contact || ""}`),
            createDataCell(classification === Classification.TOT ? "X" : ""),
            createDataCell(classification === Classification.KHA ? "X" : ""),
            createDataCell(
              classification === Classification.TRUNG_BINH ? "X" : "",
            ),
            createDataCell(classification === Classification.YEU ? "X" : ""),
            createDataCell(note),
          ],
        }),
      );
    });

    const doc = new Document({
      sections: [
        {
          properties: {
            page: {
              margin: { top: 720, right: 720, bottom: 720, left: 720 },
              size: { orientation: "landscape" },
            },
          },
          children: [
            new Paragraph({
              text: "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM",
              alignment: AlignmentType.CENTER,
              heading: HeadingLevel.HEADING_2,
            }),
            new Paragraph({
              text: "Độc lập - Tự do - Hạnh phúc",
              alignment: AlignmentType.CENTER,
              heading: HeadingLevel.HEADING_3,
            }),
            new Paragraph({ text: "" }),
            new Paragraph({
              text: `BÁO CÁO TÌNH HÌNH TƯ TƯỞNG QUÂN NHÂN`,
              alignment: AlignmentType.CENTER,
              heading: HeadingLevel.HEADING_1,
            }),
            new Paragraph({
              text: timeTitle,
              alignment: AlignmentType.CENTER,
              heading: HeadingLevel.HEADING_2,
            }),
            new Paragraph({ text: "" }),
            new Table({
              rows: tableRows,
              width: { size: 100, type: WidthType.PERCENTAGE },
            }),
          ],
        },
      ],
    });

    const blob = await Packer.toBlob(doc);
    saveAs(blob, `BaoCao_TuTuong_${timeTitle.replace(/ /g, "_")}.docx`);
  };

  const getModalData = () => {
    if (!modalUserId) return null;
    const sol = soldiers.find((s: any) => s.id === modalUserId);
    if (!sol) return null;
    const ev = currentPeriodEvalsMap[sol.id];
    return { sol, ev };
  };
  const modalData = getModalData();

  return (
    <div className="space-y-6 relative animate-in fade-in duration-500 font-sans pb-10">
      {/* Nhớ import ChevronDown từ lucide-react nếu chưa có */}
      {/* import { Users, ShieldAlert, Calendar, LayoutDashboard, ChevronDown } from "lucide-react"; */}

      <div className=" top-0 z-40 flex flex-col gap-3  backdrop-blur-xl p-3 sm:p-4 rounded-2xl sm:rounded-[2rem] border border-white/20 shadow-[0_15px_30px_0_rgba(0,0,0,0.7)]">
        {/* Hàng 1: Tabs (trái) + Bộ chọn kỳ đánh giá (phải) */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Sub-tabs: 2x2 trên mobile, 1 hàng từ sm trở lên */}
          <div className="grid grid-cols-2 sm:flex bg-white/5 p-1 rounded-xl w-full xl:w-auto border border-white/10 gap-1 sm:gap-0">
            <button
                type="button"
                onClick={() => setActiveSubTab("all")}
                className={`sm:flex-1 xl:flex-none flex justify-center items-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-2.5 rounded-lg font-black text-[11px] sm:text-xs uppercase whitespace-nowrap transition-all ${
                    activeSubTab === "all"
                        ? "bg-yellow-400/20 text-yellow-400 border border-yellow-400/50 shadow-[0_0_15px_rgba(250,204,21,0.3)]"
                        : "text-white/70 hover:text-white border border-transparent"
                }`}
            >
              <Users size={16} className="shrink-0" />
              <span>Chung</span>
            </button>

            <button
                type="button"
                onClick={() => setActiveSubTab("weak")}
                className={`sm:flex-1 xl:flex-none flex justify-center items-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-2.5 rounded-lg font-black text-[11px] sm:text-xs uppercase whitespace-nowrap transition-all ${
                    activeSubTab === "weak"
                        ? "bg-red-500/20 text-red-400 border border-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.3)]"
                        : "text-white/70 hover:text-white border border-transparent"
                }`}
            >
              <ShieldAlert size={16} className="shrink-0" />
              <span>Cá biệt</span>
            </button>

            <button
                type="button"
                onClick={() => setActiveSubTab("compare")}
                className={`sm:flex-1 xl:flex-none flex justify-center items-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-2.5 rounded-lg font-black text-[11px] sm:text-xs uppercase whitespace-nowrap transition-all ${
                    activeSubTab === "compare"
                        ? "bg-blue-500/20 text-blue-400 border border-blue-500/50 shadow-[0_0_15px_rgba(59,130,246,0.3)]"
                        : "text-white/70 hover:text-white border border-transparent"
                }`}
            >
              <Calendar size={16} className="shrink-0" />
              <span>So sánh</span>
            </button>

            <button
                type="button"
                onClick={() => setActiveSubTab("dashboard")}
                className={`sm:flex-1 xl:flex-none flex justify-center items-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-2.5 rounded-lg font-black text-[11px] sm:text-xs uppercase whitespace-nowrap transition-all ${
                    activeSubTab === "dashboard"
                        ? "bg-yellow-400/20 text-yellow-400 border border-yellow-400/50 shadow-[0_0_15px_rgba(250,204,21,0.3)]"
                        : "text-white/70 hover:text-white border border-transparent"
                }`}
            >
              <LayoutDashboard size={16} className="shrink-0" />
              <span>Thống kê phân loại</span>
            </button>
          </div>

          {/* Bộ chọn kỳ đánh giá */}
          {activeSubTab !== "dashboard" && (
              <div className="flex flex-wrap sm:flex-nowrap items-center justify-center gap-1 sm:gap-1.5 bg-white/10 px-3 py-1.5 rounded-xl sm:rounded-2xl border border-white/20 font-black text-[11px] sm:text-xs shadow-inner text-yellow-400 w-full xl:w-auto">
                <Calendar className="w-4 h-4 sm:w-5 sm:h-5 mr-1 opacity-80 shrink-0" />

                <select
                    value={periodType}
                    onChange={handlePeriodTypeChange}
                    className="outline-none bg-transparent cursor-pointer px-1.5 py-1.5 hover:text-white appearance-none transition-colors"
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

                {periodType !== "year" && (
                    <div className="w-px bg-white/20 h-5 shrink-0" />
                )}

                {periodType === "week" && (
                    <>
                      <select
                          value={periodValue}
                          onChange={(e) => setPeriodValue(Number(e.target.value))}
                          className="outline-none bg-transparent cursor-pointer px-1.5 py-1.5 hover:text-white appearance-none transition-colors"
                      >
                        {[1, 2, 3, 4].map((w) => (
                            <option key={w} value={w} className="bg-gray-900 text-white">
                              Tuần {w}
                            </option>
                        ))}
                      </select>
                      <div className="w-px bg-white/20 h-5 shrink-0" />
                      <select
                          value={selectedMonth}
                          onChange={(e) => setSelectedMonth(Number(e.target.value))}
                          className="outline-none bg-transparent cursor-pointer px-1.5 py-1.5 hover:text-white appearance-none transition-colors"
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
                        className="outline-none bg-transparent cursor-pointer px-1.5 py-1.5 hover:text-white appearance-none transition-colors"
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
                        className="outline-none bg-transparent cursor-pointer px-1.5 py-1.5 hover:text-white appearance-none transition-colors"
                    >
                      <option value={1} className="bg-gray-900 text-white">
                        Quý I
                      </option>
                      <option value={2} className="bg-gray-900 text-white">
                        Quý II
                      </option>
                      <option value={3} className="bg-gray-900 text-white">
                        Quý III
                      </option>
                      <option value={4} className="bg-gray-900 text-white">
                        Cả năm
                      </option>
                    </select>
                )}

                <div className="w-px bg-white/20 h-5 shrink-0" />

                <select
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(Number(e.target.value))}
                    className="outline-none bg-transparent cursor-pointer px-1.5 py-1.5 hover:text-white appearance-none transition-colors"
                >
                  {yearOptions.map((y) => (
                      <option key={y} value={y} className="bg-gray-900 text-white">
                        Năm {y}
                      </option>
                  ))}
                </select>
              </div>
          )}
        </div>

        {/* Hàng 2: Tìm kiếm + 2 Select Lọc */}
        {activeSubTab !== "dashboard" && (
            <div className="flex flex-col md:flex-row items-stretch md:items-center gap-2.5 sm:gap-3">
              <div className="flex-1 min-w-0 flex items-center bg-white/10 border border-white/20 rounded-xl px-3.5 sm:px-4 py-2.5 shadow-inner focus-within:border-yellow-400/50 transition-colors">
                <input
                    type="text"
                    placeholder="Tìm kiếm tên, số hiệu..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-transparent text-white text-xs font-bold outline-none placeholder-white/50 min-w-0"
                />
              </div>

              <div className="grid grid-cols-2 md:flex gap-2.5 sm:gap-3 shrink-0">
                <div className="relative min-w-0 md:w-[190px]">
                  <select
                      value={filterUnit}
                      onChange={(e) => setFilterUnit(e.target.value)}
                      className="w-full pl-3.5 pr-8 py-2.5 rounded-xl border border-white/20 bg-black/60 text-yellow-400 text-xs font-bold outline-none cursor-pointer appearance-none truncate"
                  >
                    <option value="ALL" className="bg-zinc-900 text-white">
                      Đơn vị: Tất cả
                    </option>
                    {availableUnits.map((u: any) => (
                        <option key={u} value={u} className="bg-zinc-900 text-white">
                          {u}
                        </option>
                    ))}
                  </select>
                  <ChevronDown
                      size={14}
                      className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-yellow-400/70"
                  />
                </div>

                <div className="relative min-w-0 md:w-[190px]">
                  <select
                      value={filterCategory}
                      onChange={(e) => setFilterCategory(e.target.value)}
                      className="w-full pl-3.5 pr-8 py-2.5 rounded-xl border border-white/20 bg-black/60 text-yellow-400 text-xs font-bold outline-none cursor-pointer appearance-none truncate"
                  >
                    <option value="ALL" className="bg-zinc-900 text-white">
                      Đối tượng: Tất cả
                    </option>
                    {Object.values(SoldierCategory).map((c) => (
                        <option key={c} value={c} className="bg-zinc-900 text-white">
                          {c}
                        </option>
                    ))}
                  </select>
                  <ChevronDown
                      size={14}
                      className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-yellow-400/70"
                  />
                </div>
              </div>
            </div>
        )}
      </div>
      {activeSubTab !== "compare" && (
        <div className="flex flex-col md:flex-row justify-between items-center bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/20 shadow-lg relative z-30 gap-4">
          <p className="text-xs text-white font-bold uppercase tracking-wider">
            Tổng số:{" "}
            <span className="text-yellow-400">{soldiersList.length}</span> đồng
            chí
          </p>
          <div className="flex flex-wrap gap-3">
            <input
              type="file"
              accept=".docx"
              ref={fileInputRef}
              className="hidden"
              onChange={handleImportWord}
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="bg-cyan-600/80 hover:bg-cyan-500 border border-cyan-400/50 text-white font-black uppercase text-xs px-5 py-3 rounded-xl shadow-lg flex items-center gap-2 transition-all active:scale-95"
            >
              <FileText size={16} /> Nhập Word
            </button>
            <button
              onClick={handleCopyFromPreviousPeriod}
              className="bg-purple-600/80 hover:bg-purple-500 border border-purple-400/50 text-white font-black uppercase text-xs px-5 py-3 rounded-xl shadow-lg flex items-center gap-2 transition-all active:scale-95"
            >
              <Users size={16} /> Sao chép từ tháng trước
            </button>
            <button
              onClick={handleExportWord}
              className="bg-blue-600/80 hover:bg-blue-500 border border-blue-400/50 text-white font-black uppercase text-xs px-5 py-3 rounded-xl shadow-lg flex items-center gap-2 transition-all active:scale-95"
            >
              <FileText size={16} /> Xuất Word
            </button>
            <button
              onClick={handleExportExcel}
              className="bg-green-600/80 hover:bg-green-500 border border-green-400/50 text-white font-black uppercase text-xs px-5 py-3 rounded-xl shadow-lg flex items-center gap-2 transition-all active:scale-95"
            >
              <FileSpreadsheet size={16} /> Xuất Excel
            </button>
            <button
              onClick={() => alert("Dữ liệu đã được lưu thành công!")}
              className="bg-red-600/80 hover:bg-red-500 border border-red-400/50 text-white font-black uppercase text-xs px-5 py-3 rounded-xl shadow-lg flex items-center gap-2 transition-all active:scale-95"
            >
              <Save size={16} /> Lưu dữ liệu
            </button>
          </div>
        </div>
      )}

      {activeSubTab === "dashboard" ? (
        <div className="pt-2 animate-in fade-in duration-500">
          <Dashboard soldiers={soldiers} evaluations={evaluations} />
        </div>
      ) : activeSubTab === "compare" ? (
        <CompareSubTab
          soldiers={soldiers}
          evaluations={evaluations}
          periodType={periodType}
          periodValue={periodValue}
          selectedMonth={selectedMonth}
          selectedYear={selectedYear}
        />
      ) : (
        <div className="bg-white/10 backdrop-blur-md rounded-[2.5rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)] overflow-hidden relative z-0">
          <div className="overflow-x-auto min-h-[400px] custom-scrollbar">
            <table className="w-full text-left font-sans min-w-[800px]">
              <thead className="bg-white/5 text-[10px] font-black text-white uppercase border-b border-white/10 tracking-widest">
                <tr>
                  <th className="px-8 py-6">Quân nhân</th>
                  <th className="px-6 py-6 w-48">
                    Kết quả (
                    {periodType === "week"
                      ? "Tuần"
                      : periodType === "month"
                        ? "Tháng"
                        : periodType === "quarter"
                          ? "Quý"
                          : "Năm"}
                    )
                  </th>
                  <th className="px-6 py-6 text-center">Lý do / Đặc điểm</th>
                  <th className="px-6 py-6">Ghi chú chi tiết</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 font-bold text-white transition-colors">
                {soldiersList.map((sol: any) => (
                  <EvaluationRow
                    key={sol.id}
                    sol={sol}
                    currentEval={currentPeriodEvalsMap[sol.id]}
                    onUpdate={updateEval}
                    onOpenFlags={setModalUserId}
                  />
                ))}
                {soldiersList.length === 0 && (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-8 py-10 text-center text-white italic text-sm"
                    >
                      Không có dữ liệu phù hợp.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {modalData && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
          <div className="bg-black/60 backdrop-blur-xl w-full max-w-2xl rounded-[2.5rem] shadow-[0_8px_32px_0_rgba(0,0,0,0.6)] border border-white/20 overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
            <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/10 shrink-0">
              <div>
                <h3 className="font-black text-red-400 uppercase tracking-widest text-sm drop-shadow-md">
                  CHI TIẾT VẤN ĐỀ / VI PHẠM
                </h3>
                <p className="text-[10px] text-yellow-500 font-bold mt-1">
                  Đồng chí:{" "}
                  <span className="text-white">
                    {modalData.sol.fullname_birth}
                  </span>{" "}
                  - {modalData.sol.unit}
                </p>
              </div>
              <button
                onClick={() => setModalUserId(null)}
                className="p-2 bg-white/10 rounded-full hover:bg-white/20 transition shadow-sm border border-white/20 text-white"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6 overflow-y-auto custom-scrollbar space-y-8">
              <div className="bg-white/5 p-6 rounded-[2rem] border border-white/10 shadow-inner">
                <h4 className="font-black text-red-400 uppercase text-xs tracking-widest mb-4 border-b pb-2 border-red-500/30">
                  I. CÁC NHÓM VI PHẠM KỶ LUẬT (Dành cho loại Yếu)
                </h4>
                <div className="space-y-3">
                  {Object.entries(REASON_GROUPS).map(([key, label]) => {
                    const isChecked = modalData.ev?.flags?.[key] || false;
                    return (
                      <label
                        key={key}
                        className={`flex items-start gap-4 p-4 rounded-2xl cursor-pointer transition-all border ${isChecked ? "border-red-500/80 bg-red-500/20 shadow-[0_0_15px_rgba(239,68,68,0.2)]" : "border-white/10 bg-black/30 hover:border-red-400/50 hover:bg-black/50"}`}
                      >
                        <div
                          className={`w-5 h-5 mt-0.5 rounded-full border-2 flex items-center justify-center transition-all shrink-0 ${isChecked ? "bg-red-500 border-red-500 text-white" : "border-gray-500 text-transparent"}`}
                        >
                          <Check size={12} strokeWidth={4} />
                        </div>
                        <span
                          className={`font-bold text-xs md:text-sm leading-relaxed ${isChecked ? "text-red-300" : "text-white"}`}
                        >
                          {label}
                        </span>
                        <input
                          type="checkbox"
                          className="hidden"
                          checked={isChecked}
                          onChange={() => handleToggleReason(key)}
                        />
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="bg-white/5 p-6 rounded-[2rem] border border-white/10 shadow-inner">
                <h4 className="font-black text-amber-500 uppercase text-xs tracking-widest mb-4 border-b pb-2 border-amber-500/30">
                  II. CÁC VẤN ĐỀ TƯ TƯỞNG CẦN QUAN TÂM (Chung)
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {Object.entries(FLAG_LABELS).map(([key, label]) => {
                    const isChecked = modalData.ev?.flags?.[key] || false;
                    return (
                      <label
                        key={key}
                        className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all border ${isChecked ? "border-amber-500/80 bg-amber-500/20 shadow-[0_0_15px_rgba(245,158,11,0.2)]" : "border-white/10 bg-black/30 hover:border-amber-400/50 hover:bg-black/50"}`}
                      >
                        <div
                          className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all shrink-0 ${isChecked ? "bg-amber-500 border-amber-500 text-white" : "border-gray-500 text-transparent"}`}
                        >
                          <Check size={12} strokeWidth={4} />
                        </div>
                        <span
                          className={`font-bold text-xs ${isChecked ? "text-amber-300" : "text-white"}`}
                        >
                          {label as string}
                        </span>
                        <input
                          type="checkbox"
                          className="hidden"
                          checked={isChecked}
                          onChange={() => handleToggleReason(key)}
                        />
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-white/10 bg-white/10 shrink-0">
              <button
                onClick={() => setModalUserId(null)}
                className="w-full py-4 bg-red-600/80 hover:bg-red-500 text-white font-black uppercase text-xs tracking-widest rounded-xl shadow-[0_0_15px_rgba(239,68,68,0.3)] border border-red-500/50 transition-all active:scale-95 backdrop-blur-md"
              >
                Xác nhận & Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
