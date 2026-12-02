import React, { useState, useMemo, useRef, useEffect } from "react";
import { Soldier, SoldierCategory } from "../types";
import {
  Search,
  Plus,
  FileSpreadsheet,
  Edit,
  Trash2,
  Eye,
  UserCheck,
  UserX,
  LogOut,
  RotateCcw,
  Upload,
} from "lucide-react";
import { SoldierModal } from "./SoldierModal";
import { SoldierDetailModal } from "./SoldierDetailModal";
import * as XLSX from "xlsx";
import { isUnitMatch, buildUnitFilterOptions } from "../unitHelper";
import { UnitTreeSelect } from "./UnitTreeSelect";

// BẢNG MAP DỮ LIỆU ĐỂ XUẤT VÀ NHẬP EXCEL CHÍNH XÁC
const FIELD_MAP: Record<string, keyof Soldier> = {
  "Họ tên khai sinh": "fullname_birth",
  "Họ tên thường dùng": "fullname_used",
  "Giới tính": "gender",
  "Số hiệu quân nhân": "service_id",
  "Số thẻ QN / CMND": "id_card_num",
  "Số CCCD": "citizen_id",
  "Số thẻ BHYT": "health_ins_num",
  "Ngày sinh": "dob",
  "Cấp bậc": "rank",
  "Ngày nhận cấp bậc": "rank_date",
  "Ngày cấp thẻ QN": "id_card_date",
  "Phân loại sức khỏe": "health_class",
  "Chức vụ": "position",
  "Ngày nhận chức vụ": "position_date",
  "Chuyên ngành": "cnqs",
  "Chuyên ngành quân sự": "cnqs",
  "Bậc kỹ thuật": "tech_level",
  "Đơn vị": "unit",
  "Đối tượng": "che_do",
  "Ngày nhập ngũ": "enlist_date",
  "Ngày xuất ngũ": "discharge_date",
  "Ngày tái ngũ": "reenlist_date",
  "Ngày chuyển QNCN": "to_qncn_date",
  "Ngày chuyển CNV": "to_cnv_date",
  "Nhóm lương": "salary_group",
  "Ngạch / bậc lương": "salary_grade",
  "Ngày vào Đoàn": "youth_union_date",
  "Chức vụ Đoàn": "youth_union_position",
  "Sinh hoạt Đoàn tại": "youth_union_place",
  "Ngày vào Đảng": "party_date",
  "Ngày chính thức": "party_official_date",
  "Số thẻ đảng viên": "party_card_number",
  "Chưa cấp thẻ (True/False)": "party_card_not_issued",
  "Chức vụ Đảng": "party_position",
  "Sinh hoạt tại": "party_activity_place",
  "Tặng huy hiệu Đảng": "party_badge",
  "Khen thưởng/Kỷ luật (Đảng)": "party_reward_discipline",
  "Trạng thái sinh hoạt": "party_transfer_status",
  "Ngày chuyển đi/đến": "party_transfer_date",
  "Thành phần gia đình": "family_background",
  "Thành phần bản thân": "personal_background",
  "Dân tộc": "ethnicity",
  "Tôn giáo": "religion",
  "Trình độ Văn hóa": "edu_general",
  "Trình độ Chuyên môn": "edu_professional",
  "Trình độ Chính trị": "edu_political",
  "Ngoại ngữ": "language",
  "Sức khỏe cụ thể": "health",
  "Hạng thương tật": "disability",
  "Khen thưởng": "reward",
  "Kỷ luật": "discipline",
  "Tên trường": "school_name",
  "Cấp học": "school_level",
  "Ngành học": "school_major",
  "Thời gian học": "school_time",
  "Nguyên quán": "native_place",
  "Sinh quán": "birth_place",
  "Trú quán": "residence",
  "Liên hệ khẩn cấp": "emergency_contact",
  "Họ tên Cha": "father_name",
  "Họ tên Mẹ": "mother_name",
  "Họ tên Vợ/Chồng": "spouse_name",
  "Họ và tên con": "children_count",
  "Số lượng con": "children_count",
  "Ghi chú": "note",
};

export const SoldierList = ({
  soldiers,
  setSoldiers,
  unitTree = [],
  canEdit = true,
}: any) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterUnit, setFilterUnit] = useState("ALL");
  const [filterCategory, setFilterCategory] = useState("ALL");
  const [viewMode, setViewMode] = useState<"active" | "demobilized">("active");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSoldier, setSelectedSoldier] = useState<Soldier | null>(null);
  const [detailSoldier, setDetailSoldier] = useState<Soldier | null>(null);

  // --- MỚI: STATE QUẢN LÝ XÓA HÀNG LOẠT ---
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const availableUnits = useMemo(
    () => Array.from(new Set(soldiers.map((s: any) => s.unit).filter(Boolean))),
    [soldiers],
  );

  // Đơn vị cho modal: ưu tiên cây admin, fallback tên từ soldiers
  const modalUnits = unitTree.length > 0 ? unitTree : availableUnits;

  const unitFilterOptions = useMemo(
    () => buildUnitFilterOptions(availableUnits),
    [availableUnits],
  );

  // Sau dòng 118 (unitFilterOptions), thêm:
  const flatUnits = useMemo(() => {
    if (!unitTree?.length) return [];
    const result: any[] = [];
    const childrenOf = (pid: string | null) =>
      unitTree.filter((u: any) => u.parentId === pid && u.isActive !== false);
    const walk = (
      pid: string | null,
      depth: number,
      ancestors: string[],
      visited: Set<string>,
    ) => {
      childrenOf(pid).forEach((u: any) => {
        if (visited.has(u.id)) return;
        visited.add(u.id);
        result.push({
          id: u.id,
          name: u.name,
          depth,
          hasChildren: childrenOf(u.id).length > 0,
          ancestors,
        });
        walk(u.id, depth + 1, [...ancestors, u.id], visited);
      });
    };
    walk(null, 0, [], new Set());
    return result;
  }, [unitTree]);

  const filteredSoldiers = useMemo(() => {
    return soldiers.filter((s: Soldier) => {
      const isDemob = !!s.isDemobilized;
      const statusMatch = viewMode === "active" ? !isDemob : isDemob;
      const matchUnit = isUnitMatch(s.unit, filterUnit);
      const matchCategory =
        filterCategory === "ALL" || s.che_do === filterCategory;
      const matchSearch =
        s.fullname_birth.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (s.service_id && s.service_id.includes(searchTerm));
      return statusMatch && matchUnit && matchCategory && matchSearch;
    });
  }, [soldiers, searchTerm, filterUnit, filterCategory, viewMode]);

  // Xóa danh sách đã chọn khi chuyển Tab hoặc Lọc để tránh lỗi
  useEffect(() => {
    setSelectedIds([]);
  }, [searchTerm, filterUnit, filterCategory, viewMode]);

  const handleAddNew = () => {
    setSelectedSoldier(null);
    setIsModalOpen(true);
  };
  const handleEdit = (soldier: Soldier) => {
    setSelectedSoldier(soldier);
    setIsModalOpen(true);
  };

  const handleSave = (formData: Soldier) => {
    if (selectedSoldier) {
      setSoldiers(
        soldiers.map((s: Soldier) =>
          s.id === selectedSoldier.id ? { ...formData, id: s.id } : s,
        ),
      );
    } else {
      setSoldiers([
        ...soldiers,
        { ...formData, id: Date.now().toString(), isDemobilized: false },
      ]);
    }
    setIsModalOpen(false);
    setSelectedSoldier(null);
  };

  const toggleDemobilize = (soldier: Soldier) => {
    const isDe = !!soldier.isDemobilized;
    const confirmMsg = isDe
      ? `Bạn muốn khôi phục đồng chí ${soldier.fullname_birth} về danh sách TẠI NGŨ?`
      : `Xác nhận đồng chí ${soldier.fullname_birth} đã XUẤT NGŨ?`;
    if (window.confirm(confirmMsg)) {
      setSoldiers(
        soldiers.map((s: Soldier) =>
          s.id === soldier.id
            ? {
                ...s,
                isDemobilized: !isDe,
                discharge_date: !isDe
                  ? new Date().toLocaleDateString("vi-VN")
                  : "",
              }
            : s,
        ),
      );
    }
  };

  const handleDelete = (id: string) => {
    if (
      window.confirm("Bạn có chắc chắn muốn xóa hồ sơ này vĩnh viễn không?")
    ) {
      setSoldiers(soldiers.filter((s: Soldier) => s.id !== id));
    }
  };

  // --- MỚI: XÓA HÀNG LOẠT ---
  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(filteredSoldiers.map((s: Soldier) => s.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const handleBulkDelete = () => {
    if (
      window.confirm(
        `Bạn CÓ CHẮC CHẮN muốn xóa vĩnh viễn ${selectedIds.length} hồ sơ đã chọn không? Hành động này không thể hoàn tác!`,
      )
    ) {
      setSoldiers(soldiers.filter((s: Soldier) => !selectedIds.includes(s.id)));
      setSelectedIds([]);
    }
  };

  const handleExportExcel = () => {
    const data = filteredSoldiers.map((s: Soldier, index: number) => {
      const rowData: any = { STT: index + 1 };
      Object.entries(FIELD_MAP).forEach(([vnHeader, objectKey]) => {
        rowData[vnHeader] = (s as any)[objectKey] || "";
      });
      return rowData;
    });

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "HoSoQuanNhan");
    XLSX.writeFile(wb, "DanhSach_ToanBo_ThongTin.xlsx");
  };

  // --- NÂNG CẤP: NHẬP EXCEL GHI ĐÈ THÔNG TIN NẾU TRÙNG SỐ HIỆU QUÂN NHÂN ---
  const handleImportExcel = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const data = new Uint8Array(evt.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: "array" });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet);

        if (jsonData.length === 0) {
          alert("File Excel không có dữ liệu!");
          return;
        }

        let errorCount = 0;
        let addedCount = 0;
        let updatedCount = 0;

        setSoldiers((prevSoldiers: Soldier[]) => {
          const nextSoldiers = [...prevSoldiers];

          // 1. Tạo bản đồ (Map) tra cứu nhanh dựa trên Số hiệu Quân nhân
          const serviceIdMap = new Map<string, number>();
          nextSoldiers.forEach((s, index) => {
            if (s.service_id && s.service_id.trim() !== "") {
              serviceIdMap.set(s.service_id.trim(), index);
            }
          });

          // 2. Quét từng dòng trong Excel
          jsonData.forEach((row: any, index: number) => {
            if (!row["Họ tên khai sinh"]) {
              errorCount++;
              return;
            }

            const parsedSoldier: any = { isDemobilized: false };
            Object.entries(FIELD_MAP).forEach(([vnHeader, objectKey]) => {
              parsedSoldier[objectKey] = row[vnHeader]
                ? String(row[vnHeader]).trim()
                : "";
            });

            if (!parsedSoldier.che_do)
              parsedSoldier.che_do = SoldierCategory.SY_QUAN;

            const currentServiceId = parsedSoldier.service_id?.trim();
            const existingIndex = currentServiceId
              ? serviceIdMap.get(currentServiceId)
              : undefined;

            if (existingIndex !== undefined) {
              // => NẾU ĐÃ TỒN TẠI SỐ HIỆU QUÂN NHÂN: Ghi đè (Cập nhật)
              nextSoldiers[existingIndex] = {
                ...nextSoldiers[existingIndex],
                ...parsedSoldier,
                id: nextSoldiers[existingIndex].id, // Giữ nguyên ID gốc của hệ thống
              };
              updatedCount++;
            } else {
              // => NẾU CHƯA TỒN TẠI (Hoặc không điền số hiệu): Thêm mới
              parsedSoldier.id = Date.now().toString() + "_" + index;
              nextSoldiers.push(parsedSoldier as Soldier);

              // Cập nhật lại Map để phòng trường hợp trong 1 file Excel có 2 dòng trùng nhau
              if (currentServiceId) {
                serviceIdMap.set(currentServiceId, nextSoldiers.length - 1);
              }
              addedCount++;
            }
          });

          // Hiển thị thông báo sau khi xử lý xong
          setTimeout(() => {
            alert(
              `XỬ LÝ DỮ LIỆU EXCEL THÀNH CÔNG!\n\n- Đã thêm mới: ${addedCount} hồ sơ.\n- Đã cập nhật (Ghi đè): ${updatedCount} hồ sơ (Trùng số hiệu QN).\n${errorCount > 0 ? `- Bỏ qua: ${errorCount} dòng (Không có Tên).` : ""}`,
            );
          }, 100);

          return nextSoldiers;
        });
      } catch (err) {
        console.error(err);
        alert(
          "Lỗi đọc file Excel. Vui lòng đảm bảo bạn dùng đúng file template được xuất ra từ hệ thống.",
        );
      }

      if (fileInputRef.current) fileInputRef.current.value = "";
    };
    reader.readAsArrayBuffer(file);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 font-sans">
      {/* THANH CÔNG CỤ */}
      <div className="flex flex-wrap items-center gap-4 bg-white/10 backdrop-blur-md p-4 rounded-[2rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)] relative z-20 justify-between">
        {/* Nút chuyển chế độ Xem */}
        <div className="flex p-1 bg-white/5 border border-white/10 rounded-xl shrink-0">
          <button
            onClick={() => setViewMode("active")}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-black uppercase transition-all ${viewMode === "active" ? "bg-yellow-400/20 text-yellow-400 border border-yellow-400/50 shadow-[0_0_15px_rgba(250,204,21,0.3)]" : "text-white hover:text-white"}`}
          >
            <UserCheck size={16} /> Tại ngũ
          </button>
          <button
            onClick={() => setViewMode("demobilized")}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-black uppercase transition-all ${viewMode === "demobilized" ? "bg-red-500/20 text-red-400 border border-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.3)]" : "text-white hover:text-white"}`}
          >
            <UserX size={16} /> Đã xuất ngũ
          </button>
        </div>

        {/* Cụm Tìm kiếm, Lọc và Nút chức năng */}
        <div className="flex flex-1 flex-wrap items-center gap-2 min-w-0">
          {/* Tìm kiếm — full width trên mobile, flex-1 trên lg */}
          <div className="flex items-center bg-white/10 border border-white/20 rounded-xl px-4 py-2.5 shadow-inner focus-within:border-yellow-400/50 transition-all w-full lg:w-auto lg:flex-1 lg:min-w-[160px] order-1">
            <Search className="text-white/70 mr-2 shrink-0" size={18} />
            <input
              type="text"
              placeholder="Tìm tên, số hiệu..."
              className="flex-1 bg-transparent outline-none text-xs font-bold text-white placeholder-white/50 min-w-0"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Lọc — 2 select chia đều 1 hàng trên mobile */}
          <UnitTreeSelect
            units={flatUnits}
            value={filterUnit}
            onChange={setFilterUnit}
            allowAll
            allLabel="Đơn vị: Tất cả"
            className="flex-1 min-w-0 lg:flex-none lg:w-[180px] order-2"
          />
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="px-3 py-2.5 rounded-xl border border-white/20 bg-black/60 text-yellow-400 text-xs font-bold outline-none cursor-pointer appearance-none shadow-inner truncate flex-1 min-w-0 lg:flex-none lg:w-[140px] order-3"
          >
            <option value="ALL">Đối tượng: Tất cả</option>
            {Object.values(SoldierCategory).map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          {/* Nút chức năng — mobile: hàng riêng full width, nút có chữ chia đều; lg: icon-only cùng hàng */}
          <div className="flex gap-2 items-center order-4 w-full lg:w-auto">
            {selectedIds.length > 0 && canEdit && (
              <button
                onClick={handleBulkDelete}
                className="bg-red-500/20 hover:bg-red-500/40 text-red-400 border border-red-500/50 px-3.5 py-2.5 rounded-xl font-black text-xs uppercase flex items-center justify-center gap-1.5 backdrop-blur-md transition-all active:scale-95 shadow-[0_0_15px_rgba(239,68,68,0.3)] animate-in slide-in-from-right-4 flex-1 lg:flex-none"
                title="Xóa các hồ sơ đã chọn"
              >
                <Trash2 size={16} />{" "}
                <span className="lg:hidden">Xóa {selectedIds.length} mục</span>
                <span className="hidden lg:inline">{selectedIds.length}</span>
              </button>
            )}

            <input
              type="file"
              accept=".xlsx, .xls"
              ref={fileInputRef}
              className="hidden"
              onChange={handleImportExcel}
            />

            {canEdit && (
              <button
                onClick={() => fileInputRef.current?.click()}
                className="bg-white/5 hover:bg-blue-500/10 border border-white/10 hover:border-blue-400/50 text-blue-400 px-3.5 py-2.5 rounded-xl font-black text-xs uppercase flex items-center justify-center gap-1.5 backdrop-blur-md transition-all active:scale-95 hover:shadow-[0_0_15px_rgba(59,130,246,0.2)] flex-1 lg:flex-none"
                title="Nhập Excel — tải lên file template"
              >
                <Upload size={16} />{" "}
                <span className="lg:hidden">Nhập Excel</span>
              </button>
            )}

            <button
              onClick={handleExportExcel}
              className="bg-white/5 hover:bg-green-500/10 border border-white/10 hover:border-green-400/50 text-green-400 px-3.5 py-2.5 rounded-xl font-black text-xs uppercase flex items-center justify-center gap-1.5 backdrop-blur-md transition-all active:scale-95 hover:shadow-[0_0_15px_rgba(34,197,94,0.2)] flex-1 lg:flex-none"
              title="Xuất Excel — tải file mẫu template"
            >
              <FileSpreadsheet size={16} />{" "}
              <span className="lg:hidden">Xuất Excel</span>
            </button>

            {viewMode === "active" && canEdit && (
              <button
                onClick={handleAddNew}
                className="bg-red-500/20 hover:bg-red-500/40 border border-red-400/50 text-red-400 px-3.5 py-2.5 rounded-xl font-black text-xs uppercase flex items-center justify-center gap-1.5 backdrop-blur-md transition-all active:scale-95 hover:shadow-[0_0_15px_rgba(239,68,68,0.3)] flex-1 lg:flex-none"
                title="Thêm mới quân nhân"
              >
                <Plus size={16} />{" "}
                <span className="lg:hidden xl:inline">Thêm mới</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* DANH SÁCH - KÍNH MỜ */}
      <div className="bg-white/10 backdrop-blur-md rounded-[2.5rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)] overflow-hidden">
        <div className="overflow-x-auto min-h-[400px] custom-scrollbar">
          <table className="w-full text-left">
            <thead className="bg-white/5 border-b border-white/10">
              <tr>
                {/* --- MỚI: Ô CHECKBOX CHỌN TẤT CẢ --- */}
                {canEdit && (
                  <th className="px-6 py-5 text-center w-12">
                    <input
                      type="checkbox"
                      checked={
                        filteredSoldiers.length > 0 &&
                        selectedIds.length === filteredSoldiers.length
                      }
                      onChange={handleSelectAll}
                      className="w-4 h-4 cursor-pointer accent-yellow-500 hover:scale-110 transition-transform"
                      title="Chọn tất cả danh sách đang hiển thị"
                    />
                  </th>
                )}
                <th className="px-4 py-5 text-[10px] font-black text-yellow-400 uppercase tracking-widest">
                  Họ và tên
                </th>
                <th className="px-6 py-5 text-[10px] font-black text-yellow-400 uppercase tracking-widest">
                  Đơn vị
                </th>
                <th className="px-6 py-5 text-[10px] font-black text-yellow-400 uppercase tracking-widest">
                  Đối tượng
                </th>
                {viewMode === "demobilized" && (
                  <th className="px-6 py-5 text-[10px] font-black text-yellow-400 uppercase tracking-widest">
                    Ngày xuất ngũ
                  </th>
                )}
                <th className="px-6 py-5 text-[10px] font-black text-yellow-400 uppercase tracking-widest text-right">
                  Thao tác
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {filteredSoldiers.length > 0 ? (
                filteredSoldiers.map((soldier: Soldier) => (
                  <tr
                    key={soldier.id}
                    className={`hover:bg-white/5 transition-colors group ${selectedIds.includes(soldier.id) ? "bg-yellow-400/5" : ""}`}
                  >
                    {/* --- MỚI: Ô CHECKBOX TỪNG DÒNG --- */}
                    {canEdit && (
                      <td className="px-6 py-4 text-center">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(soldier.id)}
                          onChange={() => handleSelectOne(soldier.id)}
                          className="w-4 h-4 cursor-pointer accent-yellow-500 hover:scale-110 transition-transform"
                        />
                      </td>
                    )}
                    <td
                      className="px-4 py-4 cursor-pointer"
                      onClick={() => handleSelectOne(soldier.id)}
                    >
                      <div className="font-black text-white uppercase text-sm drop-shadow-sm">
                        {soldier.fullname_birth}
                      </div>
                      <div className="text-[10px] text-yellow-500 font-bold mt-0.5">
                        Số hiệu: {soldier.service_id || "---"}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-xs font-bold text-white">
                      {soldier.unit}
                    </td>
                    <td className="px-6 py-4 text-xs font-bold text-white">
                      {soldier.che_do}
                    </td>
                    {viewMode === "demobilized" && (
                      <td className="px-6 py-4 text-xs font-bold text-white">
                        {soldier.discharge_date || "---"}
                      </td>
                    )}

                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => setDetailSoldier(soldier)}
                          className="p-2 text-blue-400 bg-blue-400/10 border border-blue-400/20 rounded-lg hover:bg-blue-400/30 transition"
                          title="Xem chi tiết"
                        >
                          <Eye size={16} />
                        </button>
                        {canEdit && (
                          <>
                            <button
                              onClick={() => handleEdit(soldier)}
                              className="p-2 text-orange-400 bg-orange-400/10 border border-orange-400/20 rounded-lg hover:bg-orange-400/30 transition"
                              title="Sửa hồ sơ"
                            >
                              <Edit size={16} />
                            </button>
                            <button
                              onClick={() => toggleDemobilize(soldier)}
                              className={`p-2 rounded-lg transition border ${viewMode === "active" ? "text-white bg-gray-400/10 border-gray-400/20 hover:bg-red-500/20 hover:text-red-400 hover:border-red-500/30" : "text-green-400 bg-green-400/10 border-green-400/20 hover:bg-green-400/30"}`}
                              title={
                                viewMode === "active"
                                  ? "Cho xuất ngũ"
                                  : "Khôi phục tại ngũ"
                              }
                            >
                              {viewMode === "active" ? (
                                <LogOut size={16} />
                              ) : (
                                <RotateCcw size={16} />
                              )}
                            </button>
                            <button
                              onClick={() => handleDelete(soldier.id)}
                              className="p-2 text-red-400 bg-red-400/10 border border-red-400/20 rounded-lg hover:bg-red-400/30 transition"
                              title="Xóa vĩnh viễn"
                            >
                              <Trash2 size={16} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={6}
                    className="px-8 py-10 text-center text-white italic text-xs font-bold"
                  >
                    {viewMode === "active"
                      ? "Không có quân nhân nào trong danh sách tại ngũ."
                      : "Danh sách xuất ngũ trống."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <SoldierModal
          soldier={selectedSoldier}
          onClose={() => setIsModalOpen(false)}
          onSave={handleSave}
          availableUnits={modalUnits}
        />
      )}
      {detailSoldier && (
        <SoldierDetailModal
          soldier={detailSoldier}
          onClose={() => setDetailSoldier(null)}
        />
      )}
    </div>
  );
};
