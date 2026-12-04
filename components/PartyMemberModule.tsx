import React, { useState, useMemo } from "react";
import { Soldier, SoldierCategory } from "../types";
import {
  Search,
  FileSpreadsheet,
  FileText,
  Save,
  Users,
  PieChart,
  ArrowRightLeft,
  UserPlus,
  UserMinus,
  Eye,
  Edit,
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
import { SoldierModal } from "./SoldierModal";
import { SoldierDetailModal } from "./SoldierDetailModal";
import { PartyProfileAdditionModule } from "./PartyProfileAdditionModule";
import { isUnitMatch, buildFlatUnits } from "../unitHelper";
import { UnitTreeSelect } from "./UnitTreeSelect";
import {
  Bar,
  BarChart,
  PieChart as RePieChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  CHART_CURSOR,
  CHART_TOOLTIP_ITEM_STYLE,
  CHART_TOOLTIP_LABEL_STYLE,
  CHART_TOOLTIP_STYLE,
} from "../chartTheme";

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

export const PartyMemberModule = ({
  soldiers,
  setSoldiers,
  partyProfileAdditions,
  setPartyProfileAdditions,
  canEdit,
  unitTree,
}: any) => {
  const [activeTab, setActiveTab] = useState<"list" | "stats" | "addition">(
    "list",
  );
  const [searchTerm, setSearchTerm] = useState("");
  const [filterUnit, setFilterUnit] = useState("ALL");
  const [filterCategory, setFilterCategory] = useState("ALL");
  const [filterTransfer, setFilterTransfer] = useState("ALL");
  // --- MỚI: BỔ SUNG STATE CHO LỌC CHI BỘ ---
  const [filterPartyCell, setFilterPartyCell] = useState("ALL");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSoldier, setSelectedSoldier] = useState<Soldier | null>(null);
  const [detailSoldier, setDetailSoldier] = useState<Soldier | null>(null);

  const partyMembers = useMemo(() => {
    return soldiers.filter(
      (s: Soldier) => s.party_date && s.party_date.trim() !== "",
    );
  }, [soldiers]);

  const allUnits = useMemo(
    () =>
      Array.from(
        new Set<string>(soldiers.map((s: Soldier) => s.unit).filter(Boolean)),
      ),
    [soldiers],
  );
  const flatUnits = useMemo(
    () => buildFlatUnits(unitTree, allUnits),
    [unitTree, allUnits],
  );

  // --- MỚI: LẤY DANH SÁCH CHI BỘ HIỆN CÓ ---
  const availablePartyCells = useMemo(() => {
    const cells = partyMembers
      .map((s: Soldier) => s.party_activity_place)
      .filter(Boolean);
    return Array.from(new Set(cells));
  }, [partyMembers]);

  const filteredMembers = useMemo(() => {
    return partyMembers.filter((s: Soldier) => {
      const matchUnit = isUnitMatch(s.unit, filterUnit);
      const matchCategory =
        filterCategory === "ALL" || s.che_do === filterCategory;
      // --- MỚI: ĐIỀU KIỆN LỌC CHI BỘ ---
      const matchPartyCell =
        filterPartyCell === "ALL" || s.party_activity_place === filterPartyCell;

      const matchSearch =
        s.fullname_birth.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (s.service_id && s.service_id.includes(searchTerm));
      const matchTransfer =
        filterTransfer === "ALL" ||
        s.party_transfer_status === filterTransfer ||
        (filterTransfer === "Nội bộ" && !s.party_transfer_status);

      return (
        matchUnit &&
        matchCategory &&
        matchPartyCell &&
        matchSearch &&
        matchTransfer
      );
    });
  }, [
    partyMembers,
    searchTerm,
    filterUnit,
    filterCategory,
    filterPartyCell,
    filterTransfer,
  ]);

  const handleTransfer = (
    id: string,
    status: "Nội bộ" | "Chuyển đến" | "Chuyển đi",
  ) => {
    const today = new Date().toLocaleDateString("vi-VN");
    setSoldiers(
      soldiers.map((s: Soldier) =>
        s.id === id
          ? {
              ...s,
              party_transfer_status: status,
              party_transfer_date: status !== "Nội bộ" ? today : "",
            }
          : s,
      ),
    );
  };

  const handleSave = (formData: Soldier) => {
    setSoldiers(
      soldiers.map((s: Soldier) => (s.id === formData.id ? formData : s)),
    );
    setIsModalOpen(false);
    setSelectedSoldier(null);
  };

  const stats = useMemo(() => {
    let female = 0,
      unionAge = 0,
      exempted = 0;
    const ageGroups = {
      "<30": 0,
      "31-35": 0,
      "36-40": 0,
      "41-45": 0,
      "46-50": 0,
      "51-55": 0,
      "56-60": 0,
      ">60": 0,
    };
    const periods = {
      before1945: 0,
      "1945_1954": 0,
      "1954_1975": 0,
      after1975: 0,
    };
    const eduGen = { "Tiểu học": 0, THCS: 0, THPT: 0 };
    const eduPro = { "Trung cấp": 0, "Cao đẳng": 0, "Đại học": 0 };
    const eduPol = { "Sơ cấp": 0, "Trung cấp": 0, "Cao cấp": 0 };
    let transferInMonth = 0,
      transferOutMonth = 0,
      transferInYear = 0,
      transferOutYear = 0;

    let siQuan = 0,
      qncn = 0,
      hsqcs = 0,
      cnv = 0;
    let chinhThuc = 0,
      duBi = 0;
    let capUyVien = 0,
      moiKetNap = 0;
    let chuaCapThe = 0,
      huyHieuDang = 0,
      khenThuongDang = 0,
      kyLuatDang = 0;

    let totalAge = 0;
    let validAgeCount = 0;

    const currentYear = new Date().getFullYear();
    const currentMonth = new Date().getMonth() + 1;

    filteredMembers.forEach((s: any) => {
      if (s.gender === "Nữ") female++;
      if (s.party_exempted) exempted++;

      if (s.che_do === SoldierCategory.SY_QUAN) siQuan++;
      else if (s.che_do === SoldierCategory.QNCN) qncn++;
      else if (s.che_do === SoldierCategory.HSQ_CS) hsqcs++;
      else cnv++;

      if (s.party_official_date && s.party_official_date.trim() !== "")
        chinhThuc++;
      else duBi++;

      if (
        s.is_party_committee ||
        (s.party_position &&
          s.party_position.toLowerCase() !== "đảng viên" &&
          s.party_position.trim() !== "")
      ) {
        capUyVien++;
      }

      if (s.party_card_not_issued) chuaCapThe++;
      if (s.party_badge && s.party_badge.trim() !== "") huyHieuDang++;

      const rewardDiscText = (s.party_reward_discipline || "").toLowerCase();
      if (
        rewardDiscText.includes("khen") ||
        rewardDiscText.includes("thưởng")
      ) {
        khenThuongDang++;
      }
      if (
        rewardDiscText.includes("kỷ luật") ||
        rewardDiscText.includes("cảnh cáo") ||
        rewardDiscText.includes("khiển trách") ||
        rewardDiscText.includes("khai trừ") ||
        rewardDiscText.includes("cách chức")
      ) {
        kyLuatDang++;
      }

      if (s.dob) {
        const birthYear = parseInt(s.dob.split("/").pop() || "0");
        if (birthYear > 1900) {
          const age = currentYear - birthYear;
          totalAge += age;
          validAgeCount++;
          if (age <= 30) {
            ageGroups["<30"]++;
            unionAge++;
          } else if (age <= 35) ageGroups["31-35"]++;
          else if (age <= 40) ageGroups["36-40"]++;
          else if (age <= 45) ageGroups["41-45"]++;
          else if (age <= 50) ageGroups["46-50"]++;
          else if (age <= 55) ageGroups["51-55"]++;
          else if (age <= 60) ageGroups["56-60"]++;
          else ageGroups[">60"]++;
        }
      }

      if (s.party_date) {
        const parts = s.party_date.split("/");
        const partyYear = parseInt(parts.pop() || "0");
        const partyMonth = parts.length > 1 ? parseInt(parts[0]) : 1;

        if (partyYear > 0) {
          if (partyYear === currentYear) moiKetNap++;

          if (partyYear < 1945) periods["before1945"]++;
          else if (partyYear < 1954 || (partyYear === 1954 && partyMonth <= 7))
            periods["1945_1954"]++;
          else if (partyYear < 1975 || (partyYear === 1975 && partyMonth <= 4))
            periods["1954_1975"]++;
          else periods["after1975"]++;
        }
      }

      if (s.edu_general)
        (eduGen as any)[s.edu_general] =
          ((eduGen as any)[s.edu_general] || 0) + 1;
      if (s.edu_professional)
        (eduPro as any)[s.edu_professional] =
          ((eduPro as any)[s.edu_professional] || 0) + 1;
      if (s.edu_political)
        (eduPol as any)[s.edu_political] =
          ((eduPol as any)[s.edu_political] || 0) + 1;

      if (s.party_transfer_date) {
        const tParts = s.party_transfer_date.split("/");
        if (tParts.length >= 3) {
          const tMonth = parseInt(tParts[1]);
          const tYear = parseInt(tParts[2]);

          if (s.party_transfer_status === "Chuyển đến") {
            if (tYear === currentYear) transferInYear++;
            if (tYear === currentYear && tMonth === currentMonth)
              transferInMonth++;
          } else if (s.party_transfer_status === "Chuyển đi") {
            if (tYear === currentYear) transferOutYear++;
            if (tYear === currentYear && tMonth === currentMonth)
              transferOutMonth++;
          }
        }
      }
    });

    let doiTuongDang = 0;
    let totalUnitSoldiers = 0;

    soldiers.forEach((s: any) => {
      if (!isUnitMatch(s.unit, filterUnit)) return;
      if (filterCategory !== "ALL" && s.che_do !== filterCategory) return;

      totalUnitSoldiers++;
      if (s.is_party_target) doiTuongDang++;
    });

    const tyLeLanhDao =
      totalUnitSoldiers > 0
        ? ((filteredMembers.length / totalUnitSoldiers) * 100).toFixed(1)
        : 0;

    return {
      total: filteredMembers.length,
      female,
      unionAge,
      exempted,
      ageGroups,
      avgAge: validAgeCount ? Math.round(totalAge / validAgeCount) : 0,
      periods,
      eduGen,
      eduPro,
      eduPol,
      transferInMonth,
      transferOutMonth,
      transferInYear,
      transferOutYear,
      siQuan,
      qncn,
      hsqcs,
      cnv,
      chinhThuc,
      duBi,
      capUyVien,
      moiKetNap,
      doiTuongDang,
      tyLeLanhDao,
      chuaCapThe,
      huyHieuDang,
      khenThuongDang,
      kyLuatDang,
    };
  }, [filteredMembers, soldiers, filterUnit, filterCategory]);

  const categoryPieData = useMemo(
    () =>
      [
        { name: "Sĩ quan", value: stats.siQuan },
        { name: "QNCN", value: stats.qncn },
        { name: "HSQ - CS", value: stats.hsqcs },
        { name: "CNV/LĐHĐ", value: stats.cnv },
      ].filter((d) => d.value > 0),
    [stats],
  );

  const unitChartData = useMemo(() => {
    const counts: Record<string, number> = {};
    filteredMembers.forEach((s: Soldier) => {
      const u = s.unit || "Chưa rõ";
      counts[u] = (counts[u] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([unit, count]) => ({ unit, count }))
      .sort((a, b) => b.count - a.count);
  }, [filteredMembers]);

  const cellChartData = useMemo(() => {
    const counts: Record<string, number> = {};
    filteredMembers.forEach((s: Soldier) => {
      const c = s.party_activity_place || "Chưa rõ";
      counts[c] = (counts[c] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([cell, count]) => ({ cell, count }))
      .sort((a, b) => b.count - a.count);
  }, [filteredMembers]);

  const PIE_COLORS = ["#ef4444", "#fb923c", "#facc15", "#22c55e", "#a855f7"];

  const handleExportExcel = () => {
    const data = filteredMembers.map((s: Soldier, index: number) => {
      const rowData: any = { STT: index + 1 };
      Object.entries(FIELD_MAP).forEach(([vnHeader, objectKey]) => {
        rowData[vnHeader] = (s as any)[objectKey] || "";
      });
      return rowData;
    });

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "DanhSachDangVien");
    XLSX.writeFile(wb, "DanhSach_ToanBo_DangVien.xlsx");
  };

  const handleExportWord = async () => {
    const doc = new Document({
      sections: [
        {
          children: [
            new Paragraph({
              text: "BÁO CÁO THỐNG KÊ ĐẢNG VIÊN",
              alignment: AlignmentType.CENTER,
              heading: HeadingLevel.HEADING_1,
            }),
            new Paragraph({
              text: `Tổng số Đảng viên: ${stats.total} đồng chí.`,
            }),
            new Paragraph({ text: `- Nữ: ${stats.female} đồng chí.` }),
            new Paragraph({
              text: `- Trong độ tuổi Đoàn: ${stats.unionAge} đồng chí.`,
            }),
            new Paragraph({
              text: `- Cấp ủy viên: ${stats.capUyVien} đồng chí.`,
            }),
            new Paragraph({ text: `- Tỷ lệ lãnh đạo: ${stats.tyLeLanhDao}%.` }),
            new Paragraph({
              text: `- Chưa cấp thẻ Đảng: ${stats.chuaCapThe} đồng chí.`,
            }),
            new Paragraph({
              text: `- Tặng huy hiệu Đảng: ${stats.huyHieuDang} đồng chí.`,
            }),
            new Paragraph({
              text: `- Khen thưởng (Đảng): ${stats.khenThuongDang} đồng chí | Kỷ luật (Đảng): ${stats.kyLuatDang} đồng chí.`,
            }),
            new Paragraph({
              text: `Độ tuổi trung bình: ${stats.avgAge} tuổi.`,
            }),
          ],
        },
      ],
    });
    const blob = await Packer.toBlob(doc);
    saveAs(blob, `ThongKe_DangVien.docx`);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 font-sans">
      {/* HEADER BỘ LỌC VÀ NÚT CHỨC NĂNG */}
      <div className="flex flex-wrap items-center gap-4 bg-white/10 backdrop-blur-md p-4 rounded-[2rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)] relative z-20 justify-between">
        <div className="flex flex-wrap bg-white/5 p-1 rounded-xl shrink-0 border border-white/10 gap-1">
          <button
            onClick={() => setActiveTab("list")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-black uppercase transition-all ${activeTab === "list" ? "bg-yellow-400/20 border border-yellow-400/50 text-yellow-400 shadow-[0_0_15px_rgba(250,204,21,0.3)]" : "text-white hover:text-white"}`}
          >
            <Users size={16} /> Danh sách
          </button>
          <button
            onClick={() => setActiveTab("stats")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-black uppercase transition-all ${activeTab === "stats" ? "bg-yellow-400/20 border border-yellow-400/50 text-yellow-400 shadow-[0_0_15px_rgba(250,204,21,0.3)]" : "text-white hover:text-white"}`}
          >
            <PieChart size={16} /> Thống kê chi tiết
          </button>
          <button
            onClick={() => setActiveTab("addition")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-black uppercase transition-all ${activeTab === "addition" ? "bg-yellow-400/20 border border-yellow-400/50 text-yellow-400 shadow-[0_0_15px_rgba(250,204,21,0.3)]" : "text-white hover:text-white"}`}
          >
            <FileText size={16} /> Bổ sung hồ sơ ĐV
          </button>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Nhóm nút xuất dữ liệu */}
          <div className="flex flex-wrap items-center gap-2 ml-auto">
            {activeTab === "list" ? (
              <button
                onClick={handleExportExcel}
                className="
              flex items-center justify-center gap-2
              px-4 py-2.5 rounded-xl
              bg-gradient-to-r from-emerald-500/15 to-green-500/10
              border border-emerald-400/30
              text-emerald-300
              font-black text-xs uppercase
              backdrop-blur-md
              transition-all duration-200
              hover:bg-emerald-500/20 hover:border-emerald-300/60
              hover:shadow-[0_0_15px_rgba(34,197,94,0.2)]
              active:scale-95
            "
              >
                <FileSpreadsheet size={17} />
                <span>Xuất Excel</span>
              </button>
            ) : (
              <button
                onClick={handleExportWord}
                className="
              flex items-center justify-center gap-2
              px-4 py-2.5 rounded-xl
              bg-gradient-to-r from-blue-500/15 to-cyan-500/10
              border border-blue-400/30
              text-cyan-300
              font-black text-xs uppercase
              backdrop-blur-md
              transition-all duration-200
              hover:bg-blue-500/20 hover:border-cyan-300/60
              hover:shadow-[0_0_15px_rgba(59,130,246,0.2)]
              active:scale-95
            "
              >
                <FileText size={17} />
                <span>Xuất Word</span>
              </button>
            )}

            <button
              onClick={() => alert("Lưu dữ liệu thành công!")}
              className="
            flex items-center justify-center gap-2
            px-4 py-2.5 rounded-xl
            bg-gradient-to-r from-red-500/15 to-rose-500/10
            border border-red-400/30
            text-red-300
            font-black text-xs uppercase
            backdrop-blur-md
            transition-all duration-200
            hover:bg-red-500/20 hover:border-red-300/60
            hover:shadow-[0_0_15px_rgba(239,68,68,0.2)]
            active:scale-95
          "
            >
              <Save size={17} />
              <span>Lưu Data</span>
            </button>
          </div>
        </div>


        {activeTab !== "addition" && (
            <div className="w-full min-w-0 flex flex-col gap-4">

              {/* HÀNG 1: KHU VỰC THAO TÁC */}
              {/* Giữ nguyên khu vực thao tác hiện tại tại đây */}

              {/* ĐƯỜNG PHÂN CÁCH */}
              <div className="h-px w-full bg-gradient-to-r from-transparent via-white/20 to-transparent" />

              {/* HÀNG 2: TÌM KIẾM VÀ BỘ LỌC */}
              <div className="
      grid w-full min-w-0
      grid-cols-1
      sm:grid-cols-2
      lg:grid-cols-3
      xl:grid-cols-6
      gap-3
    ">

                {/* TÌM KIẾM */}
                <div className="
        sm:col-span-2
        xl:col-span-2
        flex items-center min-w-0
        h-12
        bg-gradient-to-r from-blue-950/50 via-blue-900/40 to-cyan-950/40
        border border-white/20
        rounded-xl px-3 sm:px-4
        shadow-inner
        focus-within:border-cyan-400/60
        focus-within:shadow-[0_0_12px_rgba(34,211,238,0.12)]
        transition-all duration-200
      ">
                  <Search
                      className="text-cyan-300 mr-3 shrink-0"
                      size={19}
                  />

                  <input
                      type="text"
                      placeholder="Tìm tên, số hiệu..."
                      className="
            flex-1 min-w-0 w-full
            bg-transparent outline-none
            text-sm font-semibold text-white
            placeholder-white/40
          "
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>

                {/* LỌC ĐƠN VỊ */}
                <div className="min-w-0">
                  <UnitTreeSelect
                      units={flatUnits}
                      value={filterUnit}
                      onChange={setFilterUnit}
                      allowAll
                      allLabel="Đơn vị: Tất cả"
                      className="w-full min-w-0 h-12"
                  />
                </div>

                {/* LỌC CHI BỘ */}
                <select
                    value={filterPartyCell}
                    onChange={(e) => setFilterPartyCell(e.target.value)}
                    className="
          w-full min-w-0 h-12
          px-3 rounded-xl
          border border-white/20
          bg-[#102746]/90
          text-yellow-300 text-xs font-bold
          outline-none cursor-pointer
          hover:border-cyan-400/50
          focus:border-cyan-400
          transition-all duration-200
      "
                >
                  <option value="ALL">Chi bộ: Tất cả</option>

                  {availablePartyCells.map((c: any) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                  ))}
                </select>

                {/* LỌC ĐỐI TƯỢNG */}
                <select
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                    className="
          w-full min-w-0 h-12
          px-3 rounded-xl
          border border-white/20
          bg-[#102746]/90
          text-yellow-300 text-xs font-bold
          outline-none cursor-pointer
          hover:border-cyan-400/50
          focus:border-cyan-400
          transition-all duration-200
        "
                >
                  <option value="ALL">Đối tượng: Tất cả</option>

                  {Object.values(SoldierCategory).map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                  ))}
                </select>

                {/* LỌC SINH HOẠT */}
                <select
                    value={filterTransfer}
                    onChange={(e) => setFilterTransfer(e.target.value)}
                    className="
          w-full min-w-0 h-12
          px-3 rounded-xl
          border border-white/20
          bg-[#102746]/90
          text-yellow-300 text-xs font-bold
          outline-none cursor-pointer
          hover:border-cyan-400/50
          focus:border-cyan-400
          transition-all duration-200
        "
                >
                  <option value="ALL">Sinh hoạt: Tất cả</option>
                  <option value="Nội bộ">Nội bộ</option>
                  <option value="Chuyển đến">Chuyển đến</option>
                  <option value="Chuyển đi">Chuyển đi</option>
                </select>

              </div>
            </div>
        )}

      </div>

      {/* BODY CONTENT */}
      {activeTab === "addition" ? (
        <PartyProfileAdditionModule
          soldiers={soldiers}
          partyProfileAdditions={partyProfileAdditions}
          setPartyProfileAdditions={setPartyProfileAdditions}
        />
      ) : activeTab === "list" ? (
        <div className="bg-white/10 backdrop-blur-md rounded-[2.5rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)] overflow-hidden">
          <div className="overflow-x-auto min-h-[500px] custom-scrollbar">
            <table className="w-full text-left">
              <thead className="bg-white/5 border-b border-white/10 text-[10px] font-black text-yellow-400 uppercase tracking-widest">
                <tr>
                  <th className="px-8 py-5">Đảng viên</th>
                  <th className="px-6 py-5">Đơn vị / Chi bộ</th>
                  <th className="px-6 py-5 text-center">Ngày vào Đảng</th>
                  <th className="px-6 py-5 text-center">Trạng thái</th>
                  <th className="px-6 py-5 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {filteredMembers.map((s: any) => (
                  <tr
                    key={s.id}
                    className="hover:bg-white/5 transition-colors group"
                  >
                    <td className="px-8 py-4">
                      <div className="font-black text-white uppercase text-sm drop-shadow-sm">
                        {s.fullname_birth}
                      </div>
                      <div className="text-[10px] text-yellow-500 font-bold mt-0.5">
                        {s.party_position || "Đảng viên"}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-xs font-bold text-white">
                        {s.unit || "---"}
                      </div>
                      {/* --- MỚI: HIỂN THỊ TÊN CHI BỘ TRONG BẢNG --- */}
                      {s.party_activity_place && (
                        <div className="text-[10px] text-white font-bold mt-0.5 uppercase tracking-wider">
                          {s.party_activity_place}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-xs font-bold text-center text-white">
                      {s.party_date}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span
                        className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border ${
                          s.party_transfer_status === "Chuyển đến"
                            ? "bg-green-500/20 text-green-400 border-green-500/30"
                            : s.party_transfer_status === "Chuyển đi"
                              ? "bg-red-500/20 text-red-400 border-red-500/30"
                              : "bg-gray-500/20 text-white border-gray-500/30"
                        }`}
                      >
                        {s.party_transfer_status || "Nội bộ"}
                      </span>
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
                            <div className="w-px h-5 bg-white/20 mx-1"></div>
                            <button
                              onClick={() => handleTransfer(s.id, "Chuyển đến")}
                              className="p-2 text-green-400 bg-green-400/10 border border-green-400/20 rounded-lg hover:bg-green-400/30 transition"
                              title="Đánh dấu Chuyển đến"
                            >
                              <UserPlus size={16} />
                            </button>
                            <button
                              onClick={() => handleTransfer(s.id, "Chuyển đi")}
                              className="p-2 text-red-400 bg-red-400/10 border border-red-400/20 rounded-lg hover:bg-red-400/30 transition"
                              title="Đánh dấu Chuyển đi"
                            >
                              <UserMinus size={16} />
                            </button>
                            <button
                              onClick={() => handleTransfer(s.id, "Nội bộ")}
                              className="p-2 text-white bg-gray-400/10 border border-gray-400/20 rounded-lg hover:bg-gray-400/30 transition"
                              title="Khôi phục Nội bộ"
                            >
                              <ArrowRightLeft size={16} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="bg-white/10 backdrop-blur-md p-8 rounded-[2.5rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)] lg:col-span-1">
              <h4 className="text-yellow-400 font-black uppercase tracking-widest text-sm mb-6 flex items-center gap-2">
                <PieChart size={18} /> THỐNG KÊ CHUNG
              </h4>
              <div className="grid grid-cols-2 gap-4 mb-6">
                <StatBox label="Tổng Đảng viên" value={stats.total} highlight />
                <StatBox label="Đảng viên Nữ" value={stats.female} />
                <StatBox label="Độ tuổi Đoàn" value={stats.unionAge} />
                <StatBox label="Miễn sinh hoạt" value={stats.exempted} />
              </div>
            </div>

            <div className="bg-white/10 backdrop-blur-md p-8 rounded-[2.5rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)] lg:col-span-2">
              <h4 className="text-yellow-400 font-black uppercase tracking-widest text-sm mb-6">
                CƠ CẤU ĐẢNG VIÊN
              </h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <StatBox
                  label="Cấp ủy viên"
                  value={stats.capUyVien}
                  highlight
                />
                <StatBox label="Sĩ quan" value={stats.siQuan} />
                <StatBox label="QNCN" value={stats.qncn} />
                <StatBox label="HSQ - CS" value={stats.hsqcs} />

                <StatBox label="Chính thức" value={stats.chinhThuc} />
                <StatBox label="Dự bị" value={stats.duBi} />
                <StatBox label="Mới kết nạp" value={stats.moiKetNap} />
                <StatBox label="Đối tượng Đảng" value={stats.doiTuongDang} />

                <StatBox label="Chưa cấp thẻ" value={stats.chuaCapThe} />
                <StatBox label="Có Huy hiệu Đảng" value={stats.huyHieuDang} />
                <StatBox
                  label="Được khen thưởng"
                  value={stats.khenThuongDang}
                />
                <StatBox label="Bị kỷ luật" value={stats.kyLuatDang} />
              </div>
              <div className="mt-6 pt-6 border-t border-white/10 flex justify-between items-center bg-white/5 px-6 pb-6 rounded-2xl">
                <span className="text-white font-bold uppercase tracking-widest text-xs mt-6">
                  Tỷ lệ lãnh đạo{" "}
                  {filterPartyCell !== "ALL" ? "Chi bộ" : "đơn vị"}:
                </span>
                <span className="text-4xl font-black text-green-400 drop-shadow-md mt-6">
                  {stats.tyLeLanhDao}%
                </span>
              </div>
            </div>
          </div>

          {/* BIỂU ĐỒ */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Pie cơ cấu đối tượng */}
            <div className="bg-white/10 backdrop-blur-md p-8 rounded-[2.5rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)]">
              <h4 className="text-yellow-400 font-black uppercase tracking-widest text-sm mb-6">
                CƠ CẤU ĐỐI TƯỢNG
              </h4>
              <div className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <RePieChart>
                    <Pie
                      data={categoryPieData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={55}
                      outerRadius={90}
                      paddingAngle={3}
                      label={{ fill: "#fff", fontSize: 11, fontWeight: 700 }}
                    >
                      {categoryPieData.map((_, i) => (
                        <Cell
                          key={i}
                          fill={PIE_COLORS[i % PIE_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={CHART_TOOLTIP_STYLE}
                      itemStyle={CHART_TOOLTIP_ITEM_STYLE}
                      labelStyle={CHART_TOOLTIP_LABEL_STYLE}
                      cursor={CHART_CURSOR}
                    />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                  </RePieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Bar theo đơn vị */}
            <div className="bg-white/10 backdrop-blur-md p-8 rounded-[2.5rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)]">
              <h4 className="text-yellow-400 font-black uppercase tracking-widest text-sm mb-6">
                ĐẢNG VIÊN THEO ĐƠN VỊ
              </h4>
              <div className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={unitChartData}
                    layout="vertical"
                    margin={{ left: 10, right: 20 }}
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
                      width={140}
                      tick={{ fill: "#fff", fontSize: 10, fontWeight: 700 }}
                    />
                    <Tooltip
                      contentStyle={CHART_TOOLTIP_STYLE}
                      itemStyle={CHART_TOOLTIP_ITEM_STYLE}
                      labelStyle={CHART_TOOLTIP_LABEL_STYLE}
                      cursor={CHART_CURSOR}
                    />
                    <Bar
                      dataKey="count"
                      name="Số Đảng viên"
                      fill="#facc15"
                      radius={[0, 6, 6, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Bar theo chi bộ */}
            <div className="bg-white/10 backdrop-blur-md p-8 rounded-[2.5rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)]">
              <h4 className="text-yellow-400 font-black uppercase tracking-widest text-sm mb-6">
                ĐẢNG VIÊN THEO CHI BỘ
              </h4>
              <div className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={cellChartData}
                    layout="vertical"
                    margin={{ left: 10, right: 20 }}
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
                      dataKey="cell"
                      width={140}
                      tick={{ fill: "#fff", fontSize: 10, fontWeight: 700 }}
                    />
                    <Tooltip
                      contentStyle={CHART_TOOLTIP_STYLE}
                      itemStyle={CHART_TOOLTIP_ITEM_STYLE}
                      labelStyle={CHART_TOOLTIP_LABEL_STYLE}
                      cursor={CHART_CURSOR}
                    />
                    <Bar
                      dataKey="count"
                      name="Số Đảng viên"
                      fill="#fb923c"
                      radius={[0, 6, 6, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white/10 backdrop-blur-md p-8 rounded-[2.5rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)]">
              <h4 className="text-yellow-400 font-black uppercase tracking-widest text-sm mb-6">
                ĐỘ TUỔI ĐẢNG VIÊN (TB: {stats.avgAge} tuổi)
              </h4>
              <div className="grid grid-cols-4 gap-3">
                {Object.entries(stats.ageGroups).map(([label, val]) => (
                  <div
                    key={label}
                    className="bg-white/5 border border-white/10 p-3 rounded-xl text-center"
                  >
                    <p className="text-[10px] text-white hover:text-white font-bold mb-1">
                      {label}
                    </p>
                    <p className="text-lg text-white font-black">{val}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white/10 backdrop-blur-md p-8 rounded-[2.5rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)]">
              <h4 className="text-yellow-400 font-black uppercase tracking-widest text-sm mb-6">
                THỜI KỲ KẾT NẠP
              </h4>
              <div className="grid grid-cols-2 gap-4">
                <StatBox
                  label="Trước 1945"
                  value={stats.periods.before1945}
                  small
                />
                <StatBox
                  label="09/1945 - 07/1954"
                  value={stats.periods["1945_1954"]}
                  small
                />
                <StatBox
                  label="08/1954 - 04/1975"
                  value={stats.periods["1954_1975"]}
                  small
                />
                <StatBox
                  label="Từ 1975 đến nay"
                  value={stats.periods.after1975}
                  small
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="bg-white/10 backdrop-blur-md p-8 rounded-[2.5rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)] lg:col-span-1">
              <h4 className="text-yellow-400 font-black uppercase tracking-widest text-sm mb-6">
                BIẾN ĐỘNG ĐẢNG VIÊN
              </h4>
              <div className="space-y-6">
                <div>
                  <p className="text-[10px] text-yellow-500/80 font-bold mb-3 uppercase tracking-wider">
                    Trong Tháng Này
                  </p>
                  <div className="flex justify-between items-center mb-2 border-b border-white/10 pb-2">
                    <span className="text-xs text-white">Chuyển đến:</span>
                    <span className="font-black text-green-400">
                      {stats.transferInMonth}
                    </span>
                  </div>
                  <div className="flex justify-between items-center border-b border-white/10 pb-2">
                    <span className="text-xs text-white">Chuyển đi:</span>
                    <span className="font-black text-red-400">
                      {stats.transferOutMonth}
                    </span>
                  </div>
                </div>
                <div>
                  <p className="text-[10px] text-yellow-500/80 font-bold mb-3 uppercase tracking-wider">
                    Trong Năm Nay
                  </p>
                  <div className="flex justify-between items-center mb-2 border-b border-white/10 pb-2">
                    <span className="text-xs text-white">Chuyển đến:</span>
                    <span className="font-black text-green-400">
                      {stats.transferInYear}
                    </span>
                  </div>
                  <div className="flex justify-between items-center border-b border-white/10 pb-2">
                    <span className="text-xs text-white">Chuyển đi:</span>
                    <span className="font-black text-red-400">
                      {stats.transferOutYear}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white/10 backdrop-blur-md p-8 rounded-[2.5rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)] lg:col-span-2">
              <h4 className="text-yellow-400 font-black uppercase tracking-widest text-sm mb-6">
                THỐNG KÊ TRÌNH ĐỘ
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div>
                  <p className="text-[10px] text-yellow-500/80 font-bold mb-4 uppercase tracking-wider">
                    Trình độ Văn hóa
                  </p>
                  {Object.entries(stats.eduGen).map(([k, v]) => (
                    <div
                      key={k}
                      className="flex justify-between border-b border-white/10 py-2"
                    >
                      <span className="text-xs text-white">{k}</span>
                      <span className="font-bold text-white">{v}</span>
                    </div>
                  ))}
                </div>
                <div>
                  <p className="text-[10px] text-yellow-500/80 font-bold mb-4 uppercase tracking-wider">
                    Trình độ Chuyên môn
                  </p>
                  {Object.entries(stats.eduPro).map(([k, v]) => (
                    <div
                      key={k}
                      className="flex justify-between border-b border-white/10 py-2"
                    >
                      <span className="text-xs text-white">{k}</span>
                      <span className="font-bold text-white">{v}</span>
                    </div>
                  ))}
                </div>
                <div>
                  <p className="text-[10px] text-yellow-500/80 font-bold mb-4 uppercase tracking-wider">
                    Trình độ Chính trị
                  </p>
                  {Object.entries(stats.eduPol).map(([k, v]) => (
                    <div
                      key={k}
                      className="flex justify-between border-b border-white/10 py-2"
                    >
                      <span className="text-xs text-white">{k}</span>
                      <span className="font-bold text-white">{v}</span>
                    </div>
                  ))}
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
          availableUnits={allUnits}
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

const StatBox = ({ label, value, highlight, small }: any) => (
  <div
    className={`p-4 rounded-2xl border ${highlight ? "bg-yellow-400/20 border-yellow-400/50 shadow-inner" : "bg-white/5 border-white/10"} flex flex-col justify-center`}
  >
    <p
      className={`text-[10px] font-bold uppercase tracking-wider mb-2 ${highlight ? "text-yellow-400" : "text-white hover:text-white"}`}
    >
      {label}
    </p>
    <p className={`${small ? "text-2xl" : "text-3xl"} font-black text-white`}>
      {value}
    </p>
  </div>
);
