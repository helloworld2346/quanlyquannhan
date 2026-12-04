import React, { useState, useMemo } from "react";
import { Soldier, SoldierCategory } from "../types";
import type { Unit } from "../src/type/units";
import {
  Search,
  FileSpreadsheet,
  FileText,
  Save,
  Users,
  PieChart,
  Eye,
  Edit,
  Plus,
  Trash2,
  ChevronDown,
} from "lucide-react";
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
import { SoldierModal } from "./SoldierModal";
import { SoldierDetailModal } from "./SoldierDetailModal";
import { isUnitMatch, buildFlatUnits } from "../unitHelper";
import { UnitTreeSelect } from "./UnitTreeSelect";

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
  "Thành quan hệ gia đình": "family_background",
  "Thành phần bản thân": "personal_background",
  "Dân tộc": "ethnicity",
  "Tôn giáo": "religion",
  "Trình độ Văn hóa": "edu_general",
  "Trình độ Chuyên môn": "edu_professional",
  "Trình độ Chính trị": "edu_political",
  "Ngoại ngữ": "language",
  "Sức khỏe cụ thể": "health",
  "Hạng thương tật": "disability",
  "Khen thưởng chung": "reward",
  "Kỷ luật chung": "discipline",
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

interface CategoryListModuleProps {
  soldiers: Soldier[];
  setSoldiers: any;
  category: SoldierCategory | SoldierCategory[];
  title?: string;
  canEdit: boolean;
  unitTree?: Unit[];
}

export const CategoryListModule = ({
  soldiers,
  setSoldiers,
  category,
  title,
  canEdit,
  unitTree,
}: CategoryListModuleProps) => {
  const [activeTab, setActiveTab] = useState<"list" | "stats">("list");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterUnit, setFilterUnit] = useState("ALL");
  const [filterRank, setFilterRank] = useState("ALL");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSoldier, setSelectedSoldier] = useState<Soldier | null>(null);
  const [detailSoldier, setDetailSoldier] = useState<Soldier | null>(null);

  // Lọc danh sách quân nhân theo chế độ (category hoặc danh sách category)
  const categorySoldiers = useMemo(() => {
    return soldiers.filter((s: Soldier) => {
      if (s.isDemobilized) return false;
      if (Array.isArray(category)) return category.includes(s.che_do);
      return s.che_do === category;
    });
  }, [soldiers, category]);

  const availableUnits = useMemo(
    () =>
      Array.from(new Set(soldiers.map((s: Soldier) => s.unit).filter(Boolean))),
    [soldiers],
  );
  const availableRanks = useMemo(
    () =>
      Array.from(
        new Set(categorySoldiers.map((s: Soldier) => s.rank).filter(Boolean)),
      ),
    [categorySoldiers],
  );
  const flatUnits = useMemo(
    () => buildFlatUnits(unitTree, availableUnits),
    [unitTree, availableUnits],
  );

  const filteredSoldiers = useMemo(() => {
    return categorySoldiers.filter((s: Soldier) => {
      const matchUnit = isUnitMatch(s.unit, filterUnit);
      const matchRank = filterRank === "ALL" || s.rank === filterRank;
      const matchSearch =
        s.fullname_birth.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (s.service_id && s.service_id.includes(searchTerm)) ||
        (s.position &&
          s.position.toLowerCase().includes(searchTerm.toLowerCase()));
      return matchUnit && matchRank && matchSearch;
    });
  }, [categorySoldiers, searchTerm, filterUnit, filterRank]);

  const handleSave = (formData: Soldier) => {
    setSoldiers(
      soldiers.map((s: Soldier) => (s.id === formData.id ? formData : s)),
    );
    setIsModalOpen(false);
    setSelectedSoldier(null);
  };

  const handleDelete = (id: string) => {
    if (
      window.confirm("Bạn có chắc chắn muốn xóa quân nhân này khỏi danh sách?")
    ) {
      setSoldiers(soldiers.filter((s: Soldier) => s.id !== id));
    }
  };

  const handleAddSoldier = () => {
    const defaultCat = Array.isArray(category) ? category[0] : category;
    const newSoldier: Soldier = {
      id: Date.now().toString(),
      service_id: "",
      fullname_birth: "",
      unit: availableUnits[0] || "",
      che_do: defaultCat,
      rank: availableRanks[0] || "",
      isDemobilized: false,
    };
    setSelectedSoldier(newSoldier);
    setIsModalOpen(true);
  };

  const stats = useMemo(() => {
    let female = 0;
    let partyMembers = 0;
    let unionMembers = 0;
    let rewardCount = 0;
    let disciplineCount = 0;
    const healthStats: Record<string, number> = {
      "Loại 1": 0,
      "Loại 2": 0,
      "Loại 3": 0,
      "Loại 4": 0,
      "Loại 5": 0,
      "Loại 6": 0,
    };
    const rankStats: Record<string, number> = {};

    filteredSoldiers.forEach((s: any) => {
      if (s.gender === "Nữ") female++;
      if (s.party_date && s.party_date.trim() !== "") partyMembers++;
      if (s.youth_union_date && s.youth_union_date.trim() !== "")
        unionMembers++;
      if (s.reward_history && s.reward_history.length > 0) rewardCount++;
      if (s.discipline_history && s.discipline_history.length > 0)
        disciplineCount++;

      const hc = s.health_class || "Loại 1";
      if (healthStats[hc] !== undefined) healthStats[hc]++;

      const r = s.rank || "Chưa rõ";
      rankStats[r] = (rankStats[r] || 0) + 1;
    });

    return {
      total: filteredSoldiers.length,
      female,
      partyMembers,
      unionMembers,
      rewardCount,
      disciplineCount,
      healthStats,
      rankStats,
    };
  }, [filteredSoldiers]);

  // Bar: quân số theo đơn vị
  const unitChartData = useMemo(() => {
    const map: Record<string, number> = {};
    filteredSoldiers.forEach((s: Soldier) => {
      const u = s.unit || "Chưa rõ";
      map[u] = (map[u] || 0) + 1;
    });
    return Object.entries(map)
      .map(([unit, count]) => ({ unit, count }))
      .sort((a, b) => b.count - a.count);
  }, [filteredSoldiers]);

  // Bar: cơ cấu cấp bậc
  const rankChartData = useMemo(
    () =>
      Object.entries(stats.rankStats)
        .map(([rank, count]) => ({ rank, count }))
        .sort((a, b) => b.count - a.count),
    [stats],
  );

  // Pie: tỷ lệ Đảng viên / Đoàn viên / Chưa vào Đoàn Đảng
  const orgPieData = useMemo(() => {
    const other = stats.total - stats.partyMembers - stats.unionMembers;
    return [
      { name: "Đảng viên", value: stats.partyMembers, color: "#ef4444" },
      { name: "Đoàn viên", value: stats.unionMembers, color: "#3b82f6" },
      {
        name: "Chưa vào Đoàn/Đảng",
        value: Math.max(other, 0),
        color: "#64748b",
      },
    ].filter((d) => d.value > 0);
  }, [stats]);

  // Pie: phân loại sức khỏe
  const HEALTH_COLORS = [
    "#22c55e",
    "#84cc16",
    "#facc15",
    "#f97316",
    "#ef4444",
    "#991b1b",
  ];
  const healthPieData = useMemo(
    () =>
      Object.entries(stats.healthStats)
        .map(([name, value], i) => ({
          name,
          value,
          color: HEALTH_COLORS[i % HEALTH_COLORS.length],
        }))
        .filter((d) => d.value > 0),
    [stats],
  );

  const catName =
    title || (Array.isArray(category) ? "CN_VCQP_HSQ_BS" : category);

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
    XLSX.utils.book_append_sheet(wb, ws, `DanhSach_${catName}`);
    XLSX.writeFile(wb, `DanhSach_${catName}.xlsx`);
  };

  const handleExportWord = async () => {
    const doc = new Document({
      sections: [
        {
          children: [
            new Paragraph({
              text: `BÁO CÁO THỐNG KÊ DANH SÁCH ${String(catName).toUpperCase()}`,
              alignment: AlignmentType.CENTER,
              heading: HeadingLevel.HEADING_1,
            }),
            new Paragraph({ text: `Tổng số: ${stats.total} đồng chí.` }),
            new Paragraph({
              text: `- Đảng viên: ${stats.partyMembers} đồng chí.`,
            }),
            new Paragraph({
              text: `- Đoàn viên: ${stats.unionMembers} đồng chí.`,
            }),
            new Paragraph({
              text: `- Quân nhân Nữ: ${stats.female} đồng chí.`,
            }),
            new Paragraph({
              text: `- Được khen thưởng: ${stats.rewardCount} đồng chí.`,
            }),
            new Paragraph({
              text: `- Bị kỷ luật: ${stats.disciplineCount} đồng chí.`,
            }),
          ],
        },
      ],
    });
    const blob = await Packer.toBlob(doc);
    saveAs(blob, `ThongKe_${catName}.docx`);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 font-sans">
      {/* HEADER BỘ LỌC VÀ NÚT CHỨC NĂNG */}

      <div className="relative z-20 flex flex-col xl:flex-row xl:items-center justify-between gap-3 sm:gap-4 bg-white/10 backdrop-blur-md p-3 sm:p-4 rounded-2xl sm:rounded-[2rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)]">
        {/* Tabs — Full width chia đôi đều trên mobile, tự co gọn từ sm trở lên */}
        <div className="flex w-full sm:w-auto self-start xl:self-auto bg-white/5 p-1 rounded-xl shrink-0 border border-white/10">
          <button
            type="button"
            onClick={() => setActiveTab("list")}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-3 sm:px-5 py-2.5 rounded-lg text-[11px] sm:text-xs font-black uppercase whitespace-nowrap transition-all ${
              activeTab === "list"
                ? "bg-yellow-400/20 border border-yellow-400/50 text-yellow-400 shadow-[0_0_15px_rgba(250,204,21,0.3)]"
                : "text-white/60 hover:text-white border border-transparent"
            }`}
          >
            <Users size={16} className="shrink-0" />
            <span>Danh sách</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("stats")}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-3 sm:px-5 py-2.5 rounded-lg text-[11px] sm:text-xs font-black uppercase whitespace-nowrap transition-all ${
              activeTab === "stats"
                ? "bg-yellow-400/20 border border-yellow-400/50 text-yellow-400 shadow-[0_0_15px_rgba(250,204,21,0.3)]"
                : "text-white/60 hover:text-white border border-transparent"
            }`}
          >
            <PieChart size={16} className="shrink-0" />
            <span>Thống kê chi tiết</span>
          </button>
        </div>

        {/* Cụm Tìm kiếm, Lọc và Nút chức năng */}

        <div className="
  flex flex-col
  w-full min-w-0
  gap-3
">

          {/* HÀNG 1: TÌM KIẾM */}
          <div className="
    flex items-center
    w-full min-w-0
    bg-white/10
    border border-white/20
    rounded-xl
    px-3.5 sm:px-4 py-3
    shadow-inner
    focus-within:border-yellow-400/50
    focus-within:shadow-[0_0_12px_rgba(250,204,21,0.1)]
    transition-all duration-200
  ">
            <Search
                className="text-white/70 mr-2.5 shrink-0"
                size={18}
            />

            <input
                type="text"
                placeholder="Tìm tên, chức vụ, số hiệu..."
                className="
        flex-1 min-w-0 w-full
        bg-transparent outline-none
        text-xs sm:text-sm font-bold
        text-white placeholder-white/50
      "
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* HÀNG 2: BỘ LỌC + NÚT CHỨC NĂNG */}
          <div className="
    grid grid-cols-1
    sm:grid-cols-2
    lg:flex lg:flex-row
    lg:items-center
    gap-2.5
    w-full min-w-0
  ">

            {/* CỤM BỘ LỌC */}
            <div className="
      grid grid-cols-2
      gap-2
      w-full min-w-0
      lg:flex lg:flex-1
      lg:min-w-0
    ">

              {/* LỌC ĐƠN VỊ */}
              <div className="
        relative min-w-0
        lg:flex-1 lg:min-w-[140px]
      ">
                <UnitTreeSelect
                    units={flatUnits}
                    value={filterUnit}
                    onChange={setFilterUnit}
                    allowAll
                    allLabel="Đơn vị: Tất cả"
                    className="w-full min-w-0"
                />
              </div>

              {/* LỌC CẤP BẬC */}
              <div className="
        relative min-w-0
        lg:flex-1 lg:min-w-[130px]
      ">
                <select
                    value={filterRank}
                    onChange={(e) => setFilterRank(e.target.value)}
                    className="
            appearance-none
            w-full min-w-0
            h-11
            pl-3 pr-8
            rounded-xl
            border border-white/20
            bg-[#0d274b]/90
            backdrop-blur-2xl
            text-yellow-400
            text-[11px] sm:text-xs
            font-bold
            outline-none
            cursor-pointer
            shadow-inner
            hover:border-yellow-400/50
            focus:border-yellow-400
            transition-all
          "
                >
                  <option value="ALL" className="bg-zinc-900 text-white">
                    Cấp bậc: Tất cả
                  </option>

                  {availableRanks.map((r: any) => (
                      <option
                          key={r}
                          value={r}
                          className="bg-zinc-900 text-white"
                      >
                        {r}
                      </option>
                  ))}
                </select>

                <ChevronDown
                    size={14}
                    className="
            pointer-events-none
            absolute right-2.5 top-1/2
            -translate-y-1/2
            text-yellow-400/70
          "
                />
              </div>

            </div>

            {/* CỤM NÚT CHỨC NĂNG */}
            <div className="
      grid grid-cols-2
      sm:flex sm:flex-row
      items-center
      gap-2
      w-full min-w-0
      lg:w-auto lg:shrink-0
    ">

              {/* THÊM MỚI */}
              {canEdit && (
                  <button
                      type="button"
                      onClick={handleAddSoldier}
                      title="Thêm mới quân nhân"
                      className="
            w-full sm:w-auto
            lg:flex-1
            h-11
            bg-yellow-400
            hover:bg-yellow-500
            text-black
            px-3 sm:px-3.5
            rounded-xl
            font-black
            text-[11px] sm:text-xs
            uppercase
            whitespace-nowrap
            flex items-center justify-center
            gap-1.5
            transition-all
            active:scale-95
            shadow-[0_0_15px_rgba(250,204,21,0.3)]
          "
                  >
                    <Plus size={16} className="shrink-0" />
                    <span className="lg:hidden 2xl:inline">
            Thêm mới
          </span>
                  </button>
              )}

              {/* XUẤT EXCEL */}
              <button
                  type="button"
                  onClick={handleExportExcel}
                  title="Xuất Excel"
                  className="
          w-full sm:w-auto
          lg:flex-1
          h-11
          bg-white/5
          hover:bg-green-500/10
          border border-white/10
          hover:border-green-400/50
          text-green-400
          px-3 sm:px-3.5
          rounded-xl
          font-black
          text-[11px] sm:text-xs
          uppercase
          whitespace-nowrap
          flex items-center justify-center
          gap-1.5
          backdrop-blur-md
          transition-all
          active:scale-95
          hover:shadow-[0_0_15px_rgba(34,197,94,0.2)]
        "
              >
                <FileSpreadsheet size={16} className="shrink-0" />
                <span className="lg:hidden 2xl:inline">
          Xuất Excel
        </span>
              </button>

              {/* XUẤT WORD */}
              <button
                  type="button"
                  onClick={handleExportWord}
                  title="Xuất Word"
                  className="
          w-full sm:w-auto
          lg:flex-1
          h-11
          bg-white/5
          hover:bg-blue-500/10
          border border-white/10
          hover:border-blue-400/50
          text-blue-400
          px-3 sm:px-3.5
          rounded-xl
          font-black
          text-[11px] sm:text-xs
          uppercase
          whitespace-nowrap
          flex items-center justify-center
          gap-1.5
          backdrop-blur-md
          transition-all
          active:scale-95
          hover:shadow-[0_0_15px_rgba(59,130,246,0.2)]
        "
              >
                <FileText size={16} className="shrink-0" />
                <span className="lg:hidden 2xl:inline">
          Xuất Word
        </span>
              </button>

            </div>

          </div>
        </div>

      </div>

      {/* BODY CONTENT */}
      {activeTab === "list" ? (
        <div className="bg-white/10 backdrop-blur-md rounded-[2.5rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)] overflow-hidden">
          <div className="overflow-x-auto min-h-[500px] custom-scrollbar">
            <table className="w-full text-left">
              <thead className="bg-white/5 border-b border-white/10 text-[10px] font-black text-yellow-400 uppercase tracking-widest">
                <tr>
                  <th className="px-8 py-5">Quân nhân</th>
                  <th className="px-6 py-5">Đơn vị / Cấp bậc</th>
                  <th className="px-6 py-5">Chức vụ / Chuyên môn</th>
                  <th className="px-6 py-5 text-center">Đoàn / Đảng</th>
                  <th className="px-6 py-5 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {filteredSoldiers.length > 0 ? (
                  filteredSoldiers.map((s: any) => (
                    <tr
                      key={s.id}
                      className="hover:bg-white/5 transition-colors group"
                    >
                      <td className="px-8 py-4">
                        <div className="font-black text-white uppercase text-sm drop-shadow-sm">
                          {s.fullname_birth}
                        </div>
                        <div className="text-[10px] text-yellow-500 font-bold mt-0.5">
                          Số hiệu: {s.service_id || "---"}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-xs font-bold text-white">
                          {s.unit || "---"}
                        </div>
                        <div className="text-[10px] text-white font-bold mt-0.5 uppercase tracking-wider">
                          {s.rank || "---"}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-xs font-bold text-white">
                          {s.position || "---"}
                        </div>
                        <div className="text-[10px] text-white font-bold mt-0.5 truncate max-w-xs">
                          {s.cnqs || "---"}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex justify-center gap-2">
                          {s.party_date && (
                            <span className="px-2 py-0.5 rounded bg-red-500/20 text-red-400 border border-red-500/30 text-[9px] font-black uppercase">
                              Đảng viên
                            </span>
                          )}
                          {s.youth_union_date && !s.party_date && (
                            <span className="px-2 py-0.5 rounded bg-blue-500/20 text-blue-400 border border-blue-500/30 text-[9px] font-black uppercase">
                              Đoàn viên
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => setDetailSoldier(s)}
                            className="p-2 text-blue-400 bg-blue-400/10 border border-blue-400/20 rounded-lg hover:bg-blue-400/30 transition"
                            title="Xem chi tiết"
                          >
                            <Eye size={16} />
                          </button>
                          {canEdit && (
                            <>
                              <button
                                onClick={() => {
                                  setSelectedSoldier(s);
                                  setIsModalOpen(true);
                                }}
                                className="p-2 text-orange-400 bg-orange-400/10 border border-orange-400/20 rounded-lg hover:bg-orange-400/30 transition"
                                title="Sửa hồ sơ"
                              >
                                <Edit size={16} />
                              </button>
                              <button
                                onClick={() => handleDelete(s.id)}
                                className="p-2 text-red-400 bg-red-400/10 border border-red-400/20 rounded-lg hover:bg-red-400/30 transition"
                                title="Xóa quân nhân"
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
                      colSpan={5}
                      className="px-8 py-10 text-center text-white italic text-sm"
                    >
                      Không tìm thấy quân nhân phù hợp.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Hàng 1: KPI + Pie Đảng/Đoàn */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="bg-white/10 backdrop-blur-md p-8 rounded-[2.5rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)]">
              <h4 className="text-yellow-400 font-black uppercase tracking-widest text-sm mb-6 flex items-center gap-2">
                <PieChart size={18} /> THỐNG KÊ CHUNG
              </h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl border bg-yellow-400/20 border-yellow-400/50 shadow-inner flex flex-col justify-center">
                  <p className="text-[10px] font-bold uppercase tracking-wider mb-2 text-yellow-400">
                    Tổng quân số
                  </p>
                  <p className="text-3xl font-black text-white">
                    {stats.total}
                  </p>
                </div>
                <div className="p-4 rounded-2xl border bg-white/5 border-white/10 flex flex-col justify-center">
                  <p className="text-[10px] font-bold uppercase tracking-wider mb-2 text-white/70">
                    Quân nhân Nữ
                  </p>
                  <p className="text-3xl font-black text-white">
                    {stats.female}
                  </p>
                </div>
                <div className="p-4 rounded-2xl border bg-white/5 border-white/10 flex flex-col justify-center">
                  <p className="text-[10px] font-bold uppercase tracking-wider mb-2 text-white/70">
                    Đảng viên
                  </p>
                  <p className="text-3xl font-black text-white">
                    {stats.partyMembers}
                  </p>
                </div>
                <div className="p-4 rounded-2xl border bg-white/5 border-white/10 flex flex-col justify-center">
                  <p className="text-[10px] font-bold uppercase tracking-wider mb-2 text-white/70">
                    Đoàn viên
                  </p>
                  <p className="text-3xl font-black text-white">
                    {stats.unionMembers}
                  </p>
                </div>
              </div>
            </div>

            {/* Pie: Đảng / Đoàn */}
            <div className="bg-white/10 backdrop-blur-md p-8 rounded-[2.5rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)] lg:col-span-2">
              <h4 className="text-yellow-400 font-black uppercase tracking-widest text-sm mb-6">
                TỶ LỆ ĐẢNG VIÊN / ĐOÀN VIÊN
              </h4>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <RePieChart>
                    <Pie
                      data={orgPieData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={90}
                      innerRadius={50}
                      paddingAngle={5}
                      cornerRadius={8}
                    >
                      {orgPieData.map((entry) => (
                        <Cell
                          key={entry.name}
                          fill={entry.color}
                          stroke="none"
                        />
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
          </div>

          {/* Hàng 2: Bar đơn vị + Bar cấp bậc */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white/10 backdrop-blur-md p-8 rounded-[2.5rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)]">
              <h4 className="text-yellow-400 font-black uppercase tracking-widest text-sm mb-6">
                QUÂN SỐ THEO ĐƠN VỊ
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
                      labelStyle={{ color: "#facc15" }}
                      itemStyle={{ color: "#fff" }}
                      cursor={{ fill: "rgba(255,255,255,0.08)" }}
                    />
                    <Bar
                      dataKey="count"
                      name="Số lượng"
                      fill="#facc15"
                      radius={[0, 6, 6, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white/10 backdrop-blur-md p-8 rounded-[2.5rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)]">
              <h4 className="text-yellow-400 font-black uppercase tracking-widest text-sm mb-6">
                CƠ CẤU CẤP BẬC
              </h4>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={rankChartData}
                    margin={{ left: 0, right: 20 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="rgba(255,255,255,0.1)"
                    />
                    <XAxis
                      dataKey="rank"
                      tick={{ fill: "#fff", fontSize: 10 }}
                      interval={0}
                      angle={-30}
                      textAnchor="end"
                      height={70}
                    />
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
                    <Bar
                      dataKey="count"
                      name="Số lượng"
                      fill="#3b82f6"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Hàng 3: Pie sức khỏe + Khen thưởng/Kỷ luật */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white/10 backdrop-blur-md p-8 rounded-[2.5rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)]">
              <h4 className="text-yellow-400 font-black uppercase tracking-widest text-sm mb-6">
                PHÂN LOẠI SỨC KHỎE
              </h4>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <RePieChart>
                    <Pie
                      data={healthPieData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      paddingAngle={5}
                      cornerRadius={8}
                    >
                      {healthPieData.map((entry) => (
                        <Cell
                          key={entry.name}
                          fill={entry.color}
                          stroke="none"
                        />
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

            <div className="bg-white/10 backdrop-blur-md p-8 rounded-[2.5rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)] flex flex-col justify-between">
              <h4 className="text-yellow-400 font-black uppercase tracking-widest text-sm mb-6">
                KHEN THƯỞNG & KỶ LUẬT
              </h4>
              <div className="grid grid-cols-2 gap-6 my-auto">
                <div className="p-6 rounded-2xl border bg-green-500/10 border-green-500/30 flex flex-col items-center justify-center">
                  <p className="text-xs font-bold text-green-400 uppercase tracking-widest mb-2">
                    Số lượng Khen thưởng
                  </p>
                  <p className="text-4xl font-black text-white">
                    {stats.rewardCount}
                  </p>
                </div>
                <div className="p-6 rounded-2xl border bg-red-500/10 border-red-500/30 flex flex-col items-center justify-center">
                  <p className="text-xs font-bold text-red-400 uppercase tracking-widest mb-2">
                    Số lượng Kỷ luật
                  </p>
                  <p className="text-4xl font-black text-white">
                    {stats.disciplineCount}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {isModalOpen && (
        <SoldierModal
          soldier={selectedSoldier}
          onClose={() => setIsModalOpen(false)}
          onSave={handleSave}
          availableUnits={availableUnits}
          unitTree={unitTree}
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
