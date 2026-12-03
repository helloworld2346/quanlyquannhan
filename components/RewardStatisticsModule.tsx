import React, { useState, useMemo } from "react";
import { Soldier, SoldierCategory } from "../types";
import {
  Search,
  FileSpreadsheet,
  Award,
  Medal,
  BarChart2,
  CheckCircle2,
  XCircle,
  Clock,
  Eye,
  FileText,
  Download,
  X, ChevronDown,
} from "lucide-react";
import * as XLSX from "xlsx";
import {
  isUnitMatch,
  buildFlatUnits,
  flattenUnitNames,
} from "../unitHelper";
import { Unit } from "../src/type/units";
import { UnitTreeSelect } from "./UnitTreeSelect";

interface RewardStatisticsModuleProps {
  soldiers: Soldier[];
  unitTree?: Unit[];
}

export const RewardStatisticsModule = ({
  soldiers,
  unitTree = [],
}: RewardStatisticsModuleProps) => {
  // PHÂN MỤC: "statistics" (Thống kê) hoặc "tenure" (Khen thưởng niên hạn)
  const [activeSection, setActiveSection] = useState<"statistics" | "tenure">(
    "statistics",
  );

  // State mục Thống kê
  const [searchTerm, setSearchTerm] = useState("");
  const [filterUnit, setFilterUnit] = useState("ALL");
  const [filterYear, setFilterYear] = useState("ALL");

  // State mục Khen thưởng niên hạn
  const [tenureSearch, setTenureSearch] = useState("");
  const [tenureUnit, setTenureUnit] = useState("ALL");
  const [tenureCategory, setTenureCategory] = useState("ALL");
  const [tenureFilterType, setTenureFilterType] = useState("ALL");
  const [tenureYear, setTenureYear] = useState<number>(
    new Date().getFullYear(),
  );

  // State xem trước minh chứng
  const [previewAttachment, setPreviewAttachment] = useState<{
    file_attachment?: string;
    file_name?: string;
    file_type?: string;
  } | null>(null);

  // ==========================================
  // PHÂN MỤC 1: THỐNG KÊ KHEN THƯỞNG CHUNG
  // ==========================================
  const rewardList = useMemo(() => {
    const list: any[] = [];
    soldiers.forEach((s) => {
      if (s.reward_history && s.reward_history.length > 0) {
        s.reward_history.forEach((r) => {
          list.push({
            id: r.id,
            fullname: s.fullname_birth,
            service_id: s.service_id || "---",
            unit: s.unit || "---",
            rank: s.rank || "---",
            position: s.position || "---",
            year: r.year,
            decision_number: r.decision_number || "---",
            type_cq: r.type_cq || "---",
            level_cq: r.level_cq || "---",
            type_party: r.type_party || "---",
            level_party: r.level_party || "---",
            content: r.content || "---",
            file_attachment: r.file_attachment,
            file_name: r.file_name,
            file_type: r.file_type,
          });
        });
      }
    });
    return list.sort((a, b) => b.year - a.year);
  }, [soldiers]);

  const availableUnits = useMemo(
    () =>
      Array.from(
        new Set([
          ...flattenUnitNames(unitTree),
          ...rewardList.map((item) => item.unit).filter(Boolean),
        ]),
      ),
    [rewardList, unitTree],
  );
  const availableYears = useMemo(
    () =>
      Array.from(
        new Set(rewardList.map((item) => item.year).filter(Boolean)),
      ).sort((a, b) => b - a),
    [rewardList],
  );
  const flatUnits = useMemo(
    () => buildFlatUnits(unitTree, availableUnits),
    [unitTree, availableUnits],
  );

  const filteredRewards = useMemo(() => {
    return rewardList.filter((r) => {
      const matchUnit = isUnitMatch(r.unit, filterUnit);
      const matchYear =
        filterYear === "ALL" || r.year.toString() === filterYear;
      const matchSearch =
        r.fullname.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.service_id.includes(searchTerm) ||
        (r.decision_number &&
          r.decision_number.toLowerCase().includes(searchTerm.toLowerCase())) ||
        r.content.toLowerCase().includes(searchTerm.toLowerCase());
      return matchUnit && matchYear && matchSearch;
    });
  }, [rewardList, searchTerm, filterUnit, filterYear]);

  const handleExportStatisticsExcel = () => {
    const data = filteredRewards.map((r, index) => ({
      STT: index + 1,
      "Họ và tên": r.fullname,
      "Số hiệu QN": r.service_id,
      "Đơn vị": r.unit,
      "Cấp bậc": r.rank,
      "Chức vụ": r.position,
      "Năm khen thưởng": r.year,
      "Số quyết định": r.decision_number,
      "Hình thức chính quyền": r.type_cq,
      "Cấp khen thưởng chính quyền": r.level_cq,
      "Hình thức Đảng": r.type_party,
      "Cấp khen thưởng Đảng": r.level_party,
      "Nội dung khen thưởng": r.content,
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "ThongKeKhenThuong");
    XLSX.writeFile(wb, "BaoCao_ThongKe_KhenThuong.xlsx");
  };

  // ==========================================
  // PHÂN MỤC 2: KHEN THƯỞNG NIÊN HẠN
  // ==========================================
  const parseEnlistDate = (dateStr?: string) => {
    if (!dateStr || typeof dateStr !== "string") return null;
    const s = dateStr.trim();
    const parts = s.split(/[\/\-.]/);
    if (parts.length === 3) {
      if (parts[0].length === 4)
        return {
          year: parseInt(parts[0], 10),
          month: parseInt(parts[1], 10) || 1,
        };
      if (parts[2].length === 4)
        return {
          year: parseInt(parts[2], 10),
          month: parseInt(parts[1], 10) || 1,
        };
    } else if (parts.length === 2) {
      if (parts[1].length === 4)
        return {
          year: parseInt(parts[1], 10),
          month: parseInt(parts[0], 10) || 1,
        };
    } else {
      const match = s.match(/\b(19\d{2}|20\d{2})\b/);
      if (match) return { year: parseInt(match[1], 10), month: 1 };
    }
    return null;
  };

  const tenureSoldiers = useMemo(() => {
    return soldiers
      .filter((s) => !s.isDemobilized)
      .map((s) => {
        const enlist = parseEnlistDate(s.enlist_date);
        let yearsOfService = 0;
        if (enlist) {
          yearsOfService = Math.max(0, tenureYear - enlist.year);
        }

        const eligibleBa = yearsOfService >= 10;
        const eligibleNhi = yearsOfService >= 15;
        const eligibleNhat = yearsOfService >= 20;
        const eligibleQkqt = yearsOfService >= 25;

        let highestMedal = "Chưa đủ niên hạn";
        if (eligibleQkqt)
          highestMedal = "Huy chương Quân kỳ quyết thắng (25 năm)";
        else if (eligibleNhat)
          highestMedal = "HC Chiến sĩ vẻ vang hạng Nhất (20 năm)";
        else if (eligibleNhi)
          highestMedal = "HC Chiến sĩ vẻ vang hạng Nhì (15 năm)";
        else if (eligibleBa)
          highestMedal = "HC Chiến sĩ vẻ vang hạng Ba (10 năm)";

        return {
          ...s,
          enlist_parsed: enlist,
          yearsOfService,
          eligibleBa,
          eligibleNhi,
          eligibleNhat,
          eligibleQkqt,
          highestMedal,
        };
      });
  }, [soldiers, tenureYear]);

  const allAvailableUnits = useMemo(
    () => Array.from(new Set(soldiers.map((s) => s.unit).filter(Boolean))),
    [soldiers],
  );
  const tenureFlatUnits = useMemo(
    () => buildFlatUnits(unitTree, allAvailableUnits),
    [unitTree, allAvailableUnits],
  );

  const filteredTenureSoldiers = useMemo(() => {
    return tenureSoldiers.filter((s) => {
      const matchUnit = isUnitMatch(s.unit, tenureUnit);
      const matchCat = tenureCategory === "ALL" || s.che_do === tenureCategory;
      const matchSearch =
        s.fullname_birth.toLowerCase().includes(tenureSearch.toLowerCase()) ||
        (s.service_id && s.service_id.includes(tenureSearch)) ||
        (s.unit && s.unit.toLowerCase().includes(tenureSearch.toLowerCase()));

      let matchType = true;
      if (tenureFilterType === "ba") matchType = s.eligibleBa;
      else if (tenureFilterType === "nhi") matchType = s.eligibleNhi;
      else if (tenureFilterType === "nhat") matchType = s.eligibleNhat;
      else if (tenureFilterType === "qkqt") matchType = s.eligibleQkqt;
      else if (tenureFilterType === "not_yet") matchType = !s.eligibleBa;

      return matchUnit && matchCat && matchSearch && matchType;
    });
  }, [
    tenureSoldiers,
    tenureUnit,
    tenureCategory,
    tenureSearch,
    tenureFilterType,
  ]);

  // Thống kê nhanh theo niên hạn
  const tenureStats = useMemo(() => {
    const total = tenureSoldiers.length;
    const countBa = tenureSoldiers.filter((s) => s.eligibleBa).length;
    const countNhi = tenureSoldiers.filter((s) => s.eligibleNhi).length;
    const countNhat = tenureSoldiers.filter((s) => s.eligibleNhat).length;
    const countQkqt = tenureSoldiers.filter((s) => s.eligibleQkqt).length;
    return { total, countBa, countNhi, countNhat, countQkqt };
  }, [tenureSoldiers]);

  const handleExportTenureExcel = () => {
    const data = filteredTenureSoldiers.map((s, index) => ({
      STT: index + 1,
      "Họ và tên": s.fullname_birth,
      "Số hiệu": s.service_id || "",
      "Đơn vị": s.unit || "",
      "Cấp bậc": s.rank || "",
      "Chức vụ": s.position || "",
      "Đối tượng": s.che_do || "",
      "Ngày nhập ngũ": s.enlist_date || "",
      "Năm xét": tenureYear,
      "Thâm niên (năm)": s.yearsOfService,
      "HC CSVV hạng Ba (10 năm)": s.eligibleBa ? "ĐỦ ĐIỀU KIỆN" : "Chưa đủ",
      "HC CSVV hạng Nhì (15 năm)": s.eligibleNhi ? "ĐỦ ĐIỀU KIỆN" : "Chưa đủ",
      "HC CSVV hạng Nhất (20 năm)": s.eligibleNhat ? "ĐỦ ĐIỀU KIỆN" : "Chưa đủ",
      "HC Quân kỳ quyết thắng (25 năm)": s.eligibleQkqt
        ? "ĐỦ ĐIỀU KIỆN"
        : "Chưa đủ",
      "Khen thưởng niên hạn cao nhất": s.highestMedal,
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "KhenThuongNienHan");
    XLSX.writeFile(wb, `DanhSach_DeNghi_KhenThuong_NienHan_${tenureYear}.xlsx`);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 font-sans">
      {/* THANH CHUYỂN ĐỔI PHÂN MỤC */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white/10 backdrop-blur-md p-4 rounded-[2rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)] relative z-20">
        <div className="flex bg-white/5 p-1 rounded-xl shrink-0 border border-white/10">
          <button
            onClick={() => setActiveSection("statistics")}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-black uppercase transition-all ${
              activeSection === "statistics"
                ? "bg-yellow-400/20 border border-yellow-400/50 text-yellow-400 shadow-[0_0_15px_rgba(250,204,21,0.3)]"
                : "text-white/80 hover:text-white"
            }`}
          >
            <BarChart2 size={16} /> Thống Kê
          </button>
          <button
            onClick={() => setActiveSection("tenure")}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-black uppercase transition-all ${
              activeSection === "tenure"
                ? "bg-yellow-400/20 border border-yellow-400/50 text-yellow-400 shadow-[0_0_15px_rgba(250,204,21,0.3)]"
                : "text-white/80 hover:text-white"
            }`}
          >
            <Medal size={16} /> Khen Thưởng Niên Hạn
          </button>
        </div>

        <div className="text-right hidden sm:block">
          <p className="text-xs font-black text-yellow-400 uppercase tracking-wider">
            {activeSection === "statistics"
              ? "TỔNG HỢP CÁC QUYẾT ĐỊNH KHEN THƯỞNG"
              : "TRA CỨU & XÉT DUYỆT THEO NIÊN HẠN PHỤC VỤ"}
          </p>
        </div>
      </div>

      {/* ========================================================= */}
      {/* PHÂN MỤC 1: THỐNG KÊ (GIỮ NGUYÊN NỘI DUNG HIỆN TẠI)       */}
      {/* ========================================================= */}
      {activeSection === "statistics" && (
        <div className="space-y-6 animate-in fade-in duration-300">
          {/* HEADER BỘ LỌC VÀ NÚT CHỨC NĂNG */}
          {/* Nếu chưa import ChevronDown từ lucide-react thì thêm vào: */}
          {/* import { Award, Search, FileSpreadsheet, ChevronDown } from "lucide-react"; */}

          <div className="bg-white/10 backdrop-blur-md p-4 sm:p-6 rounded-2xl sm:rounded-[2rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)] relative z-20 flex flex-col gap-4">
            {/* Hàng 1: Tiêu đề + Nút Xuất Excel */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                <div className="p-2.5 sm:p-3 bg-yellow-400/20 border border-yellow-400/50 rounded-xl text-yellow-400 shadow-[0_0_15px_rgba(250,204,21,0.3)] shrink-0">
                  <Award size={24} />
                </div>
                <div className="min-w-0">
                  <h2 className="text-base sm:text-xl font-black text-yellow-400 uppercase drop-shadow-md leading-tight">
                    THỐNG KÊ KHEN THƯỞNG
                  </h2>
                  <p className="text-[11px] sm:text-xs font-bold text-white/90 uppercase tracking-wider sm:tracking-widest mt-0.5">
                    Tổng hợp khen thưởng toàn quân nhân
                  </p>
                </div>
              </div>

              <button
                  type="button"
                  onClick={handleExportStatisticsExcel}
                  className="w-full sm:w-auto h-[42px] bg-white/5 hover:bg-green-500/10 border border-white/15 hover:border-green-400/50 text-green-400 px-4 rounded-xl font-black text-xs uppercase whitespace-nowrap flex items-center justify-center gap-2 backdrop-blur-md transition-all active:scale-95 hover:shadow-[0_0_15px_rgba(34,197,94,0.2)] shrink-0"
              >
                <FileSpreadsheet size={16} className="shrink-0" />
                <span>Xuất Excel</span>
              </button>
            </div>

            {/* Hàng 2: Tìm kiếm + Lọc Đơn vị + Lọc Năm */}
            <div className="flex flex-col md:flex-row items-stretch md:items-center gap-2.5">
              {/* Ô tìm kiếm */}
              <div className="flex-1 min-w-0 h-[42px] flex items-center bg-white/10 border border-white/20 rounded-xl px-3.5 shadow-inner focus-within:border-yellow-400/50 transition-colors">
                <Search className="text-white/80 mr-2 shrink-0" size={16} />
                <input
                    type="text"
                    placeholder="Tìm tên quân nhân, nội dung..."
                    className="w-full bg-transparent outline-none text-xs font-bold text-white placeholder-white/50 min-w-0"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              {/* 2 Bộ lọc: Chia đôi 50/50 trên mobile, cố định đều từ md+ */}
              <div className="grid grid-cols-2 md:flex items-center gap-2.5 shrink-0">
                <div className="min-w-0 md:w-[190px]">
                  <UnitTreeSelect
                      units={flatUnits}
                      value={filterUnit}
                      onChange={setFilterUnit}
                      allowAll
                      allLabel="Đơn vị: Tất cả"
                      className="w-full h-[42px]"
                  />
                </div>

                <div className="relative min-w-0 md:w-[135px]">
                  <select
                      value={filterYear}
                      onChange={(e) => setFilterYear(e.target.value)}
                      className="w-full h-[42px] pl-3 pr-8 rounded-xl border border-white/20 bg-[#0d274b]/90 backdrop-blur-2xl text-yellow-400 text-xs font-bold outline-none cursor-pointer appearance-none truncate transition-all"
                  >
                    <option value="ALL" className="bg-[#0d274b] text-yellow-400 font-bold">
                      Năm: Tất cả
                    </option>
                    {availableYears.map((y: any) => (
                        <option key={y} value={y} className="bg-[#0d274b] text-white">
                          {y}
                        </option>
                    ))}
                  </select>
                  <ChevronDown
                      size={14}
                      className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-yellow-400/80"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* BẢNG DỮ LIỆU CHÍNH */}
          <div className="bg-white/10 backdrop-blur-md rounded-[2.5rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)] overflow-hidden">
            <div className="overflow-x-auto min-h-[500px] custom-scrollbar">
              <table className="w-full text-left">
                <thead className="bg-white/5 border-b border-white/10 text-[10px] font-black text-yellow-400 uppercase tracking-widest">
                  <tr>
                    <th className="px-6 py-5 w-16 text-center">STT</th>
                    <th className="px-6 py-5">Họ và tên</th>
                    <th className="px-6 py-5">Đơn vị / Cấp bậc</th>
                    <th className="px-4 py-5 text-center">Năm</th>
                    <th className="px-6 py-5">Số quyết định</th>
                    <th className="px-6 py-5">Khen thưởng (Chính quyền)</th>
                    <th className="px-6 py-5">Khen thưởng (Đảng)</th>
                    <th className="px-6 py-5">Nội dung khen thưởng</th>
                    <th className="px-4 py-5 text-center">Minh chứng</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {filteredRewards.length > 0 ? (
                    filteredRewards.map((r: any, idx: number) => (
                      <tr
                        key={r.id + "-" + idx}
                        className="hover:bg-white/5 transition-colors text-xs font-bold text-white/80"
                      >
                        <td className="px-6 py-4 text-center text-white/90 font-black">
                          {idx + 1}
                        </td>
                        <td className="px-6 py-4 text-white uppercase font-black text-sm">
                          {r.fullname}
                          <div className="text-[10px] text-white/90 font-bold mt-0.5 normal-case">
                            Số hiệu: {r.service_id}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div>{r.unit}</div>
                          <div className="text-[10px] text-yellow-500/80 font-bold mt-0.5">
                            {r.rank}
                          </div>
                        </td>
                        <td className="px-4 py-4 text-center text-yellow-400 font-black text-sm">
                          {r.year}
                        </td>
                        <td className="px-6 py-4 text-yellow-400 font-bold">
                          {r.decision_number}
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-white">{r.type_cq}</div>
                          <div className="text-[10px] text-white/90">
                            Cấp: {r.level_cq}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-white">{r.type_party}</div>
                          <div className="text-[10px] text-white/90">
                            Cấp: {r.level_party}
                          </div>
                        </td>
                        <td className="px-6 py-4 max-w-xs break-words font-medium text-white/90 italic">
                          "{r.content}"
                        </td>
                        <td className="px-4 py-4 text-center">
                          {r.file_attachment ? (
                            <button
                              type="button"
                              onClick={() =>
                                setPreviewAttachment({
                                  file_attachment: r.file_attachment,
                                  file_name: r.file_name,
                                  file_type: r.file_type,
                                })
                              }
                              className="px-2.5 py-1.5 bg-yellow-400/20 hover:bg-yellow-400/30 border border-yellow-400/40 text-yellow-300 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-all shadow-sm"
                              title={r.file_name || "Xem minh chứng"}
                            >
                              {r.file_type === "pdf" ||
                              r.file_attachment?.startsWith(
                                "data:application/pdf",
                              ) ? (
                                <FileText size={14} className="text-red-400" />
                              ) : (
                                <Eye size={14} className="text-yellow-400" />
                              )}
                              <span>Xem</span>
                            </button>
                          ) : (
                            <span className="text-white/40 text-[11px] italic">
                              Không có
                            </span>
                          )}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={9}
                        className="px-8 py-10 text-center text-white italic text-sm"
                      >
                        Không tìm thấy thông tin khen thưởng nào.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* PHÂN MỤC 2: KHEN THƯỞNG NIÊN HẠN                          */}
      {/* ========================================================= */}
      {activeSection === "tenure" && (
        <div className="space-y-6 animate-in fade-in duration-300">
          {/* CÁC THẺ THỐNG KÊ NHANH KPI */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-amber-500/30 shadow-lg">
              <p className="text-[10px] font-black uppercase text-amber-400 tracking-wider">
                HC CS Vẻ Vang Hạng Ba
              </p>
              <div className="flex justify-between items-baseline mt-2">
                <span className="text-2xl font-black text-white">
                  {tenureStats.countBa}
                </span>
                <span className="text-[11px] text-white/80 font-bold">
                  Niên hạn 10 năm
                </span>
              </div>
            </div>

            <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-blue-500/30 shadow-lg">
              <p className="text-[10px] font-black uppercase text-blue-400 tracking-wider">
                HC CS Vẻ Vang Hạng Nhì
              </p>
              <div className="flex justify-between items-baseline mt-2">
                <span className="text-2xl font-black text-white">
                  {tenureStats.countNhi}
                </span>
                <span className="text-[11px] text-white/80 font-bold">
                  Niên hạn 15 năm
                </span>
              </div>
            </div>

            <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-yellow-500/30 shadow-lg">
              <p className="text-[10px] font-black uppercase text-yellow-400 tracking-wider">
                HC CS Vẻ Vang Hạng Nhất
              </p>
              <div className="flex justify-between items-baseline mt-2">
                <span className="text-2xl font-black text-white">
                  {tenureStats.countNhat}
                </span>
                <span className="text-[11px] text-white/80 font-bold">
                  Niên hạn 20 năm
                </span>
              </div>
            </div>

            <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-red-500/30 shadow-lg">
              <p className="text-[10px] font-black uppercase text-red-400 tracking-wider">
                HC Quân Kỳ Quyết Thắng
              </p>
              <div className="flex justify-between items-baseline mt-2">
                <span className="text-2xl font-black text-white">
                  {tenureStats.countQkqt}
                </span>
                <span className="text-[11px] text-white/80 font-bold">
                  Niên hạn 25 năm
                </span>
              </div>
            </div>
          </div>

          {/* THANH CÔNG CỤ LỌC NIÊN HẠN */}
          <div className="flex flex-wrap items-center gap-4 bg-white/10 backdrop-blur-md p-4 rounded-[2rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)] relative z-20 justify-between">
            <div className="flex flex-wrap flex-1 gap-2 min-w-[300px] items-center">
              <div className="flex-1 flex items-center bg-white/10 border border-white/20 rounded-xl px-4 py-2.5 shadow-inner focus-within:border-yellow-400/50 transition-colors min-w-[150px]">
                <Search className="text-white/80 mr-2 shrink-0" size={18} />
                <input
                  type="text"
                  placeholder="Tìm tên, số hiệu..."
                  className="flex-1 bg-transparent outline-none text-xs font-bold text-white placeholder-white/30 min-w-0"
                  value={tenureSearch}
                  onChange={(e) => setTenureSearch(e.target.value)}
                />
              </div>

              <UnitTreeSelect
                units={tenureFlatUnits}
                value={tenureUnit}
                onChange={setTenureUnit}
                allowAll
                allLabel="Đơn vị: Tất cả"
                className="w-full sm:w-[220px]"
              />

              <select
                value={tenureCategory}
                onChange={(e) => setTenureCategory(e.target.value)}
                className="px-3 py-2.5 rounded-xl border border-white/20 bg-black/60 text-yellow-400 text-xs font-bold outline-none cursor-pointer appearance-none truncate max-w-[130px] shrink-0"
              >
                <option value="ALL">Đối tượng: Tất cả</option>
                {Object.values(SoldierCategory).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              <select
                value={tenureFilterType}
                onChange={(e) => setTenureFilterType(e.target.value)}
                className="px-3 py-2.5 rounded-xl border border-white/20 bg-black/60 text-yellow-400 text-xs font-bold outline-none cursor-pointer appearance-none truncate max-w-[180px] shrink-0"
              >
                <option value="ALL">Mốc HC: Tất cả quân nhân</option>
                <option value="qkqt">
                  ⭐ HC Quân kỳ quyết thắng (từ 25 năm)
                </option>
                <option value="nhat">
                  🥇 HC CS vẻ vang Hạng Nhất (từ 20 năm)
                </option>
                <option value="nhi">
                  🥈 HC CS vẻ vang Hạng Nhì (từ 15 năm)
                </option>
                <option value="ba">🥉 HC CS vẻ vang Hạng Ba (từ 10 năm)</option>
                <option value="not_yet">
                  ⏳ Chưa đủ niên hạn (dưới 10 năm)
                </option>
              </select>

              <div className="flex items-center gap-1.5 bg-black/60 border border-white/20 px-3 py-2 rounded-xl shrink-0">
                <Clock size={15} className="text-yellow-400" />
                <span className="text-[10px] text-yellow-400 font-bold uppercase">
                  Năm xét:
                </span>
                <select
                  value={tenureYear}
                  onChange={(e) => setTenureYear(Number(e.target.value))}
                  className="bg-transparent text-yellow-400 text-xs font-black outline-none cursor-pointer"
                >
                  {Array.from({ length: 15 }, (_, i) => 2020 + i).map((y) => (
                    <option
                      key={y}
                      value={y}
                      className="bg-zinc-900 text-white"
                    >
                      {y}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 shrink-0 items-center">
              <button
                onClick={handleExportTenureExcel}
                className="bg-white/5 hover:bg-green-500/10 border border-white/10 hover:border-green-400/50 text-green-400 px-3.5 py-2.5 rounded-xl font-black text-xs uppercase flex items-center gap-1.5 backdrop-blur-md transition-all active:scale-95 hover:shadow-[0_0_15px_rgba(34,197,94,0.2)]"
              >
                <FileSpreadsheet size={16} /> <span>Xuất Excel Đề Nghị</span>
              </button>
            </div>
          </div>

          {/* BẢNG DANH SÁCH KHEN THƯỞNG NIÊN HẠN */}
          <div className="bg-white/10 backdrop-blur-md rounded-[2.5rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)] overflow-hidden">
            <div className="overflow-x-auto min-h-[500px] custom-scrollbar">
              <table className="w-full text-left font-sans min-w-[1100px]">
                <thead className="bg-white/5 border-b border-white/10 text-[10px] font-black text-yellow-400 uppercase tracking-widest">
                  <tr>
                    <th className="px-4 py-4 w-12 text-center" rowSpan={2}>
                      STT
                    </th>
                    <th className="px-6 py-4" rowSpan={2}>
                      Quân nhân
                    </th>
                    <th className="px-4 py-4 text-center" rowSpan={2}>
                      Ngày nhập ngũ
                    </th>
                    <th
                      className="px-4 py-4 text-center w-24 border-r border-white/10"
                      rowSpan={2}
                    >
                      Thâm niên ({tenureYear})
                    </th>
                    <th
                      className="px-2 py-2 text-center border-b border-white/10"
                      colSpan={4}
                    >
                      CÁC MỐC KHEN THƯỞNG NIÊN HẠN
                    </th>
                    <th
                      className="px-6 py-4 text-center border-l border-white/10"
                      rowSpan={2}
                    >
                      Khen thưởng cao nhất
                    </th>
                  </tr>
                  <tr>
                    <th className="px-3 py-2 text-center text-amber-400/90 text-[9px]">
                      Hạng Ba (10 năm)
                    </th>
                    <th className="px-3 py-2 text-center text-blue-400/90 text-[9px]">
                      Hạng Nhì (15 năm)
                    </th>
                    <th className="px-3 py-2 text-center text-yellow-400 text-[9px]">
                      Hạng Nhất (20 năm)
                    </th>
                    <th className="px-3 py-2 text-center text-red-400 text-[9px]">
                      Quân kỳ QT (25 năm)
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {filteredTenureSoldiers.length > 0 ? (
                    filteredTenureSoldiers.map((s, idx) => (
                      <tr
                        key={s.id}
                        className="hover:bg-white/5 transition-colors text-xs font-bold text-white/80"
                      >
                        <td className="px-4 py-4 text-center text-white/90 font-black">
                          {idx + 1}
                        </td>
                        <td className="px-6 py-4">
                          <div className="font-black text-white uppercase text-sm">
                            {s.fullname_birth}
                          </div>
                          <div className="text-[10px] text-yellow-500/80 font-bold mt-0.5">
                            {s.unit || "---"} | {s.rank || "---"}{" "}
                            {s.position ? `- ${s.position}` : ""}
                          </div>
                          <div className="text-[10px] text-white/90">
                            Số hiệu: {s.service_id || "---"}
                          </div>
                        </td>
                        <td className="px-4 py-4 text-center text-white font-mono font-bold">
                          {s.enlist_date || (
                            <span className="text-white/80 italic">
                              Chưa nhập
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-4 text-center border-r border-white/10 font-black text-sm text-yellow-400 font-mono">
                          {s.enlist_date ? `${s.yearsOfService} năm` : "---"}
                        </td>

                        {/* HẠNG BA (10 NĂM) */}
                        <td className="px-3 py-4 text-center">
                          {s.eligibleBa ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black bg-amber-500/20 text-amber-300 border border-amber-500/40">
                              <CheckCircle2 size={12} /> Đủ ĐK
                            </span>
                          ) : (
                            <span className="text-[10px] text-white/80 font-medium italic">
                              Chưa đủ
                            </span>
                          )}
                        </td>

                        {/* HẠNG NHÌ (15 NĂM) */}
                        <td className="px-3 py-4 text-center">
                          {s.eligibleNhi ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black bg-blue-500/20 text-blue-300 border border-blue-500/40">
                              <CheckCircle2 size={12} /> Đủ ĐK
                            </span>
                          ) : (
                            <span className="text-[10px] text-white/80 font-medium italic">
                              Chưa đủ
                            </span>
                          )}
                        </td>

                        {/* HẠNG NHẤT (20 NĂM) */}
                        <td className="px-3 py-4 text-center">
                          {s.eligibleNhat ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black bg-yellow-400/20 text-yellow-300 border border-yellow-400/40 shadow-[0_0_10px_rgba(250,204,21,0.2)]">
                              <CheckCircle2 size={12} /> Đủ ĐK
                            </span>
                          ) : (
                            <span className="text-[10px] text-white/80 font-medium italic">
                              Chưa đủ
                            </span>
                          )}
                        </td>

                        {/* QUÂN KỲ QUYẾT THẮNG (25 NĂM) */}
                        <td className="px-3 py-4 text-center">
                          {s.eligibleQkqt ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black bg-red-500/20 text-red-300 border border-red-500/40 shadow-[0_0_12px_rgba(239,68,68,0.3)] animate-pulse">
                              ⭐ Đủ ĐK
                            </span>
                          ) : (
                            <span className="text-[10px] text-white/80 font-medium italic">
                              Chưa đủ
                            </span>
                          )}
                        </td>

                        {/* KHEN THƯỞNG CAO NHẤT */}
                        <td className="px-6 py-4 text-center border-l border-white/10">
                          <span
                            className={`text-[11px] font-black uppercase px-3 py-1.5 rounded-lg border block truncate ${
                              s.eligibleQkqt
                                ? "text-red-400 bg-red-500/10 border-red-500/30"
                                : s.eligibleNhat
                                  ? "text-yellow-400 bg-yellow-400/10 border-yellow-400/30"
                                  : s.eligibleNhi
                                    ? "text-blue-400 bg-blue-500/10 border-blue-500/30"
                                    : s.eligibleBa
                                      ? "text-amber-400 bg-amber-500/10 border-amber-500/30"
                                      : "text-white/50 bg-white/5 border-white/10"
                            }`}
                          >
                            {s.highestMedal}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={9}
                        className="px-8 py-10 text-center text-white/90 italic text-sm"
                      >
                        Không tìm thấy quân nhân nào phù hợp tiêu chí lọc.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="p-4 border-t border-white/10 bg-black/20 flex justify-between items-center text-xs text-white/90 font-bold uppercase tracking-wider">
              <span>
                Đang hiển thị:{" "}
                <strong className="text-yellow-400">
                  {filteredTenureSoldiers.length}
                </strong>{" "}
                / {tenureSoldiers.length} đồng chí
              </span>
              <span className="italic text-[11px] normal-case text-white/90">
                * Căn cứ niên hạn tính từ Ngày nhập ngũ đến năm xét {tenureYear}
                .
              </span>
            </div>
          </div>
        </div>
      )}

      {/* MODAL XEM TRƯỚC MINH CHỨNG (HÌNH ẢNH / PDF) */}
      {previewAttachment && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="relative w-full max-w-4xl bg-zinc-950 border border-yellow-400/30 rounded-2xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
            {/* Header modal */}
            <div className="flex items-center justify-between p-4 border-b border-white/10 bg-white/10">
              <div className="flex items-center gap-2 text-yellow-400 font-bold text-sm truncate pr-4">
                {previewAttachment.file_type === "pdf" ||
                previewAttachment.file_attachment?.startsWith(
                  "data:application/pdf",
                ) ? (
                  <FileText size={18} className="text-red-400 shrink-0" />
                ) : (
                  <Award size={18} className="text-yellow-400 shrink-0" />
                )}
                <span className="truncate">
                  {previewAttachment.file_name || "Minh chứng khen thưởng"}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {previewAttachment.file_attachment && (
                  <a
                    href={previewAttachment.file_attachment}
                    download={previewAttachment.file_name || "minh-chung.dat"}
                    className="p-2 bg-yellow-400/20 hover:bg-yellow-400/30 text-yellow-400 rounded-lg text-xs font-bold flex items-center gap-1 transition-all"
                    title="Tải về máy"
                  >
                    <Download size={16} />
                    <span className="hidden sm:inline">Tải về</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setPreviewAttachment(null)}
                  className="p-2 bg-white/5 hover:bg-red-500/20 text-white/80 hover:text-red-400 rounded-lg transition-all"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Nội dung xem trước */}
            <div className="flex-1 overflow-auto p-4 flex items-center justify-center bg-black/60">
              {previewAttachment.file_type === "pdf" ||
              previewAttachment.file_attachment?.startsWith(
                "data:application/pdf",
              ) ? (
                <iframe
                  src={previewAttachment.file_attachment}
                  className="w-full h-[70vh] rounded-lg border border-white/10"
                  title="PDF Preview"
                />
              ) : (
                <img
                  src={previewAttachment.file_attachment}
                  alt={previewAttachment.file_name || "Minh chứng"}
                  className="max-h-[70vh] max-w-full object-contain rounded-lg shadow-lg border border-white/10"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
