import React, { useState, useMemo } from "react";
import { Soldier } from "../types";
import {
  Search,
  FileSpreadsheet,
  ShieldAlert,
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

interface DisciplineStatisticsModuleProps {
  soldiers: Soldier[];
  unitTree?: Unit[];
}

export const DisciplineStatisticsModule = ({
  soldiers,
  unitTree = [],
}: DisciplineStatisticsModuleProps) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterUnit, setFilterUnit] = useState("ALL");
  const [filterYear, setFilterYear] = useState("ALL");

  // State xem trước minh chứng
  const [previewAttachment, setPreviewAttachment] = useState<{
    file_attachment?: string;
    file_name?: string;
    file_type?: string;
  } | null>(null);

  // Lọc ra tất cả các dòng kỷ luật kèm theo thông tin quân nhân
  const disciplineList = useMemo(() => {
    const list: any[] = [];
    soldiers.forEach((s) => {
      if (s.discipline_history && s.discipline_history.length > 0) {
        s.discipline_history.forEach((d) => {
          list.push({
            id: d.id,
            fullname: s.fullname_birth,
            service_id: s.service_id || "---",
            unit: s.unit || "---",
            rank: s.rank || "---",
            position: s.position || "---",
            year: d.year,
            decision_number: d.decision_number || "---",
            type_cq: d.type_cq || "---",
            level_cq: d.level_cq || "---",
            type_party: d.type_party || "---",
            level_party: d.level_party || "---",
            violation_content: d.violation_content || "---",
            note: d.note || "",
            file_attachment: d.file_attachment,
            file_name: d.file_name,
            file_type: d.file_type,
          });
        });
      }
    });
    // Sắp xếp theo năm giảm dần
    return list.sort((a, b) => b.year - a.year);
  }, [soldiers]);

  const availableUnits = useMemo(
    () =>
      Array.from(
        new Set([
          ...flattenUnitNames(unitTree),
          ...disciplineList.map((item) => item.unit).filter(Boolean),
        ]),
      ),
    [disciplineList, unitTree],
  );
  const availableYears = useMemo(
    () =>
      Array.from(
        new Set(disciplineList.map((item) => item.year).filter(Boolean)),
      ).sort((a, b) => b - a),
    [disciplineList],
  );
  const flatUnits = useMemo(
    () => buildFlatUnits(unitTree, availableUnits),
    [unitTree, availableUnits],
  );

  const filteredDisciplines = useMemo(() => {
    return disciplineList.filter((d) => {
      const matchUnit = isUnitMatch(d.unit, filterUnit);
      const matchYear =
        filterYear === "ALL" || d.year.toString() === filterYear;
      const matchSearch =
        d.fullname.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.service_id.includes(searchTerm) ||
        (d.decision_number &&
          d.decision_number.toLowerCase().includes(searchTerm.toLowerCase())) ||
        d.violation_content.toLowerCase().includes(searchTerm.toLowerCase());
      return matchUnit && matchYear && matchSearch;
    });
  }, [disciplineList, searchTerm, filterUnit, filterYear]);

  const handleExportExcel = () => {
    const data = filteredDisciplines.map((d, index) => ({
      STT: index + 1,
      "Họ và tên": d.fullname,
      "Số hiệu QN": d.service_id,
      "Đơn vị": d.unit,
      "Cấp bậc": d.rank,
      "Chức vụ": d.position,
      "Năm xử lý": d.year,
      "Số quyết định": d.decision_number,
      "Hình thức chính quyền": d.type_cq,
      "Cấp xử lý chính quyền": d.level_cq,
      "Hình thức Đảng": d.type_party,
      "Cấp xử lý Đảng": d.level_party,
      "Nội dung vi phạm": d.violation_content,
      "Ghi chú": d.note,
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "ThongKeKyLuat");
    XLSX.writeFile(wb, "BaoCao_ThongKe_KyLuat.xlsx");
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 font-sans">
      {/* HEADER BỘ LỌC VÀ NÚT CHỨC NĂNG */}


      <div className="bg-white/10 backdrop-blur-md p-4 sm:p-6 rounded-2xl sm:rounded-[2rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)] relative z-20 flex flex-col gap-4">
        {/* Hàng 1: Tiêu đề + Nút Xuất Excel */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <div className="p-2.5 sm:p-3 bg-red-500/20 border border-red-500/50 rounded-xl text-red-400 shadow-[0_0_15px_rgba(239,68,68,0.3)] shrink-0">
              <ShieldAlert size={24} />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-xl font-black text-red-400 uppercase drop-shadow-md leading-tight">
                THỐNG KÊ KỶ LUẬT
              </h2>
              <p className="text-[11px] sm:text-xs font-bold text-white/90 uppercase tracking-wider sm:tracking-widest mt-0.5">
                Tổng hợp xử lý kỷ luật toàn quân nhân
              </p>
            </div>
          </div>

          <button
              type="button"
              onClick={handleExportExcel}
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
                placeholder="Tìm tên quân nhân, hành vi vi phạm..."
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
                <th className="px-6 py-5">Kỷ luật (Chính quyền)</th>
                <th className="px-6 py-5">Kỷ luật (Đảng)</th>
                <th className="px-6 py-5">Nội dung vi phạm / Ghi chú</th>
                <th className="px-4 py-5 text-center">Minh chứng</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {filteredDisciplines.length > 0 ? (
                filteredDisciplines.map((d: any, idx: number) => (
                  <tr
                    key={d.id + "-" + idx}
                    className="hover:bg-white/5 transition-colors text-xs font-bold text-white"
                  >
                    <td className="px-6 py-4 text-center text-white font-black">
                      {idx + 1}
                    </td>
                    <td className="px-6 py-4 text-white uppercase font-black text-sm">
                      {d.fullname}
                      <div className="text-[10px] text-white font-bold mt-0.5 normal-case">
                        Số hiệu: {d.service_id}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div>{d.unit}</div>
                      <div className="text-[10px] text-yellow-500/80 font-bold mt-0.5">
                        {d.rank}
                      </div>
                    </td>
                    <td className="px-4 py-4 text-center text-red-400 font-black text-sm">
                      {d.year}
                    </td>
                    <td className="px-6 py-4 text-red-400 font-bold">
                      {d.decision_number}
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-white">{d.type_cq}</div>
                      <div className="text-[10px] text-white">
                        Cấp: {d.level_cq}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-white">{d.type_party}</div>
                      <div className="text-[10px] text-white">
                        Cấp: {d.level_party}
                      </div>
                    </td>
                    <td className="px-6 py-4 max-w-xs break-words">
                      <div className="font-medium text-red-300">
                        "{d.violation_content}"
                      </div>
                      {d.note && (
                        <div className="text-[10px] text-white italic mt-1">
                          Ghi chú: {d.note}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-4 text-center">
                      {d.file_attachment ? (
                        <button
                          type="button"
                          onClick={() =>
                            setPreviewAttachment({
                              file_attachment: d.file_attachment,
                              file_name: d.file_name,
                              file_type: d.file_type,
                            })
                          }
                          className="px-2.5 py-1.5 bg-red-500/20 hover:bg-red-500/30 border border-red-500/40 text-red-300 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-all shadow-sm"
                          title={d.file_name || "Xem minh chứng"}
                        >
                          {d.file_type === "pdf" ||
                          d.file_attachment?.startsWith(
                            "data:application/pdf",
                          ) ? (
                            <FileText size={14} className="text-red-400" />
                          ) : (
                            <Eye size={14} className="text-red-400" />
                          )}
                          <span>Xem</span>
                        </button>
                      ) : (
                        <span className="text-white text-[11px] italic">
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
                    Không tìm thấy thông tin kỷ luật nào.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL XEM TRƯỚC MINH CHỨNG (HÌNH ẢNH / PDF) */}
      {previewAttachment && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="relative w-full max-w-4xl bg-gray-950 border border-red-500/30 rounded-2xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
            {/* Header modal */}
            <div className="flex items-center justify-between p-4 border-b border-white/10 bg-white/10">
              <div className="flex items-center gap-2 text-red-400 font-bold text-sm truncate pr-4">
                {previewAttachment.file_type === "pdf" ||
                previewAttachment.file_attachment?.startsWith(
                  "data:application/pdf",
                ) ? (
                  <FileText size={18} className="text-red-400 shrink-0" />
                ) : (
                  <ShieldAlert size={18} className="text-red-400 shrink-0" />
                )}
                <span className="truncate">
                  {previewAttachment.file_name || "Quyết định kỷ luật"}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {previewAttachment.file_attachment && (
                  <a
                    href={previewAttachment.file_attachment}
                    download={previewAttachment.file_name || "ky-luat.dat"}
                    className="p-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg text-xs font-bold flex items-center gap-1 transition-all"
                    title="Tải về máy"
                  >
                    <Download size={16} />
                    <span className="hidden sm:inline">Tải về</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setPreviewAttachment(null)}
                  className="p-2 bg-white/5 hover:bg-red-500/20 text-white hover:text-red-400 rounded-lg transition-all"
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
