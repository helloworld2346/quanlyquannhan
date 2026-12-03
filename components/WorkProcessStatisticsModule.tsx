import React, { useState, useMemo } from "react";
import { Soldier } from "../types";
import {
  Search,
  FileSpreadsheet,
  Briefcase,
  Paperclip,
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

interface WorkProcessStatisticsModuleProps {
  soldiers: Soldier[];
  unitTree?: Unit[];
}

export const WorkProcessStatisticsModule = ({
  soldiers,
  unitTree = [],
}: WorkProcessStatisticsModuleProps) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterUnit, setFilterUnit] = useState("ALL");
  const [filterYear, setFilterYear] = useState("ALL");

  // State xem trước minh chứng
  const [previewAttachment, setPreviewAttachment] = useState<{
    file_attachment?: string;
    file_name?: string;
    file_type?: string;
  } | null>(null);

  // Lọc ra tất cả quá trình công tác kèm theo thông tin quân nhân
  const processList = useMemo(() => {
    const list: any[] = [];
    soldiers.forEach((s) => {
      if (s.party_history && s.party_history.length > 0) {
        s.party_history.forEach((h) => {
          list.push({
            id: h.id,
            fullname: s.fullname_birth,
            service_id: s.service_id || "---",
            unit: s.unit || "---",
            rank: s.rank || "---",
            position_current: s.position || "---",
            year: h.year,
            branch: h.branch || "---",
            position_history: h.position || "---",
            note: h.note || "",
            file_attachment: h.file_attachment,
            file_name: h.file_name,
            file_type: h.file_type,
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
          ...processList.map((item) => item.unit).filter(Boolean),
        ]),
      ),
    [processList, unitTree],
  );
  const availableYears = useMemo(
    () =>
      Array.from(
        new Set(processList.map((item) => item.year).filter(Boolean)),
      ).sort((a, b) => b - a),
    [processList],
  );
  const flatUnits = useMemo(
    () => buildFlatUnits(unitTree, availableUnits),
    [unitTree, availableUnits],
  );

  const filteredProcess = useMemo(() => {
    return processList.filter((p) => {
      const matchUnit = isUnitMatch(p.unit, filterUnit);
      const matchYear =
        filterYear === "ALL" || p.year.toString() === filterYear;
      const matchSearch =
        p.fullname.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.service_id.includes(searchTerm) ||
        p.branch.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.position_history.toLowerCase().includes(searchTerm.toLowerCase());
      return matchUnit && matchYear && matchSearch;
    });
  }, [processList, searchTerm, filterUnit, filterYear]);

  const handleExportExcel = () => {
    const data = filteredProcess.map((p, index) => ({
      STT: index + 1,
      "Họ và tên": p.fullname,
      "Số hiệu QN": p.service_id,
      "Đơn vị hiện tại": p.unit,
      "Cấp bậc hiện tại": p.rank,
      Năm: p.year,
      "Đơn vị / Chi bộ sinh hoạt công tác": p.branch,
      "Chức vụ (Đảng / Chính quyền)": p.position_history,
      "Ghi chú": p.note,
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "QuaTrinhCongTac");
    XLSX.writeFile(wb, "BaoCao_QuaTrinhCongTac.xlsx");
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 font-sans">
      {/* HEADER BỘ LỌC VÀ NÚT CHỨC NĂNG */}
      <div className="bg-white/10 backdrop-blur-md p-4 sm:p-6 rounded-2xl sm:rounded-[2rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)] relative z-20 flex flex-col gap-4">
        {/* Hàng 1: Tiêu đề + Nút Xuất Excel */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <div className="p-2.5 sm:p-3 bg-yellow-400/20 border border-yellow-400/50 rounded-xl text-yellow-400 shadow-[0_0_15px_rgba(250,204,21,0.3)] shrink-0">
              <Briefcase size={24} />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-xl font-black text-yellow-400 uppercase drop-shadow-md leading-tight">
                QUÁ TRÌNH CÔNG TÁC THƯỜNG NIÊN
              </h2>
              <p className="text-[11px] sm:text-xs font-bold text-white/85 uppercase tracking-wider sm:tracking-widest mt-0.5">
                Tổng hợp quá trình sinh hoạt & công tác của quân nhân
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
            <Search className="text-white/70 mr-2 shrink-0" size={16} />
            <input
                type="text"
                placeholder="Tìm tên quân nhân, đơn vị công tác, chức vụ..."
                className="w-full bg-transparent outline-none text-xs font-bold text-white placeholder-white/50 min-w-0"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* 2 Bộ lọc: Chia đôi 50/50 trên mobile, kích thước cố định khớp nhau từ md+ */}
          <div className="grid grid-cols-2 md:flex items-center gap-2.5 shrink-0">
            <div className="min-w-0 md:w-[180px]">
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
                <th className="px-6 py-5">Đơn vị / Cấp bậc hiện tại</th>
                <th className="px-4 py-5 text-center">Năm</th>
                <th className="px-6 py-5">
                  Chi bộ / Đơn vị công tác (Lịch sử)
                </th>
                <th className="px-6 py-5">Chức vụ đảm nhiệm (Lịch sử)</th>
                <th className="px-6 py-5">Ghi chú</th>
                <th className="px-6 py-5 text-center">Minh chứng</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {filteredProcess.length > 0 ? (
                filteredProcess.map((p: any, idx: number) => (
                  <tr
                    key={p.id + "-" + idx}
                    className="hover:bg-white/5 transition-colors text-xs font-bold text-white"
                  >
                    <td className="px-6 py-4 text-center text-white font-black">
                      {idx + 1}
                    </td>
                    <td className="px-6 py-4 text-white uppercase font-black text-sm">
                      {p.fullname}
                      <div className="text-[10px] text-white font-bold mt-0.5 normal-case">
                        Số hiệu: {p.service_id}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div>{p.unit}</div>
                      <div className="text-[10px] text-yellow-500/80 font-bold mt-0.5">
                        {p.rank}
                      </div>
                    </td>
                    <td className="px-4 py-4 text-center text-yellow-400 font-black text-sm">
                      {p.year}
                    </td>
                    <td className="px-6 py-4 text-white font-black">
                      {p.branch}
                    </td>
                    <td className="px-6 py-4 text-white">
                      {p.position_history}
                    </td>
                    <td className="px-6 py-4 max-w-xs break-words font-medium text-white hover:text-white italic">
                      {p.note || "---"}
                    </td>
                    <td className="px-6 py-4 text-center">
                      {p.file_attachment ? (
                        <button
                          type="button"
                          onClick={() =>
                            setPreviewAttachment({
                              file_attachment: p.file_attachment,
                              file_name: p.file_name,
                              file_type: p.file_type,
                            })
                          }
                          className="px-2.5 py-1.5 bg-yellow-400/20 hover:bg-yellow-400/30 border border-yellow-400/40 text-yellow-300 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-all shadow-sm"
                          title={p.file_name || "Xem minh chứng"}
                        >
                          {p.file_type === "pdf" ||
                          p.file_attachment?.startsWith(
                            "data:application/pdf",
                          ) ? (
                            <FileText size={14} className="text-yellow-400" />
                          ) : (
                            <Eye size={14} className="text-yellow-400" />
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
                    colSpan={8}
                    className="px-8 py-10 text-center text-white italic text-sm"
                  >
                    Không tìm thấy thông tin quá trình công tác nào.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL XEM TRƯỚC TÀI LIỆU MINH CHỨNG */}
      {previewAttachment && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-300">
          <div className="bg-[#18181b] border border-white/20 w-full max-w-4xl max-h-[90vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden">
            <div className="p-4 border-b border-white/10 flex justify-between items-center bg-white/5">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-yellow-400/20 text-yellow-400 rounded-xl">
                  {previewAttachment.file_type === "pdf" ||
                  previewAttachment.file_attachment?.startsWith(
                    "data:application/pdf",
                  ) ? (
                    <FileText size={20} />
                  ) : (
                    <Eye size={20} />
                  )}
                </div>
                <div>
                  <h4 className="text-sm font-black text-white uppercase tracking-wider">
                    TÀI LIỆU MINH CHỨNG
                  </h4>
                  <p className="text-[11px] text-white hover:text-white">
                    {previewAttachment.file_name || "Tài liệu đính kèm"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {previewAttachment.file_attachment && (
                  <a
                    href={previewAttachment.file_attachment}
                    download={
                      previewAttachment.file_name || "minh_chung_cong_tac"
                    }
                    className="px-3 py-1.5 bg-yellow-400 text-black rounded-xl font-bold text-xs flex items-center gap-1.5 hover:bg-yellow-300 transition-colors shadow-lg"
                  >
                    <Download size={14} /> <span>Tải về</span>
                  </a>
                )}
                <button
                  onClick={() => setPreviewAttachment(null)}
                  className="p-2 text-white hover:text-white hover:bg-white/10 rounded-xl transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto p-4 flex items-center justify-center bg-white/10">
              {previewAttachment.file_type === "pdf" ||
              previewAttachment.file_attachment?.startsWith(
                "data:application/pdf",
              ) ? (
                <iframe
                  src={previewAttachment.file_attachment}
                  className="w-full h-[65vh] rounded-xl border border-white/10"
                  title="Xem trước PDF"
                />
              ) : (
                <img
                  src={previewAttachment.file_attachment}
                  alt={previewAttachment.file_name || "Minh chứng"}
                  className="max-w-full max-h-[65vh] object-contain rounded-xl shadow-lg border border-white/10"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
