import React, { useState, useMemo } from "react";
import {
  Soldier,
  SoldierCategory,
  EvalPeriodType,
  OfficerClassification,
} from "../types";
import {
  Calendar,
  Save,
  FileSpreadsheet,
  FileText,
  PieChart,
  Users,
  ShieldAlert,
  Activity,
  Eye,
  X,
} from "lucide-react";
import * as XLSX from "xlsx";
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
import { SoldierDetailModal } from "./SoldierDetailModal";
import {
  isUnitMatch,
  buildUnitFilterOptions,
  flattenUnitNames,
} from "../unitHelper";

const OfficerEvaluationRow = ({ sol, currentEval, onUpdate }: any) => {
  const classification =
    currentEval?.classification || OfficerClassification.TOT;
  const reasonDetail = currentEval?.reason_detail || "";

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onUpdate(sol.id, { classification: e.target.value });
  };

  return (
    <tr className="hover:bg-white/5 transition-colors border-b border-white/10 last:border-0 group">
      <td className="px-8 py-4 align-middle">
        <div className="font-black text-white uppercase text-sm drop-shadow-sm">
          {sol.fullname_birth}
        </div>
        <div className="text-[10px] text-yellow-500/80 font-black tracking-widest">
          {sol.unit || "---"} - {sol.rank || "Chưa rõ"}
        </div>
        <div className="text-[10px] text-white font-bold mt-0.5">
          {sol.position || "Chưa rõ chức vụ"}
        </div>
      </td>
      <td className="px-6 py-4 align-middle">
        <select
          value={classification}
          onChange={handleSelectChange}
          className={`text-xs font-black p-3 rounded-xl border outline-none w-full cursor-pointer transition-all shadow-sm appearance-none ${
            classification === OfficerClassification.XUAT_SAC
              ? "text-purple-400 bg-purple-500/10 border-purple-500/30"
              : classification === OfficerClassification.TOT
                ? "text-green-400 bg-green-500/10 border-green-500/30"
                : classification === OfficerClassification.HOAN_THANH
                  ? "text-blue-400 bg-blue-500/10 border-blue-500/30"
                  : "text-red-400 bg-red-500/10 border-red-500/30"
          }`}
        >
          {Object.values(OfficerClassification).map((c) => (
            <option key={c} value={c} className="bg-gray-900 text-white">
              {c}
            </option>
          ))}
        </select>
      </td>
      <td className="px-6 py-4 align-middle">
        <input
          type="text"
          value={reasonDetail}
          onChange={(e) => onUpdate(sol.id, { reason_detail: e.target.value })}
          className="w-full text-xs font-bold border border-white/20 bg-white/10 text-white rounded-xl p-3 outline-none focus:border-yellow-400 transition-all placeholder-gray-500"
          placeholder="Nhập nhận xét / lý do..."
        />
      </td>
    </tr>
  );
};

export const OfficerModule = ({
  soldiers,
  officerEvaluations,
  setOfficerEvaluations,
  unitTree = [],
}: any) => {
  const [activeTab, setActiveTab] = useState<"stats" | "eval">("stats");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterUnit, setFilterUnit] = useState("ALL");

  const [periodType, setPeriodType] = useState<EvalPeriodType>("month");
  const [periodValue, setPeriodValue] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [detailSoldier, setDetailSoldier] = useState<Soldier | null>(null);

  const officers = useMemo(() => {
    return soldiers.filter(
      (s: Soldier) => s.che_do === SoldierCategory.SY_QUAN && !s.isDemobilized,
    );
  }, [soldiers]);

  const availableUnits = useMemo(
    () =>
      Array.from(
        new Set([
          ...flattenUnitNames(unitTree),
          ...officers.map((s: Soldier) => s.unit).filter(Boolean),
        ]),
      ),
    [officers, unitTree],
  );
  const unitFilterOptions = useMemo(
    () => buildUnitFilterOptions(availableUnits),
    [availableUnits],
  );
  const yearOptions = useMemo(
    () => Array.from({ length: 11 }, (_, i) => 2026 + i),
    [],
  );

  const handlePeriodTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const type = e.target.value as EvalPeriodType;
    setPeriodType(type);
    if (type === "month") setPeriodValue(new Date().getMonth() + 1);
    else if (type === "quarter")
      setPeriodValue(Math.floor(new Date().getMonth() / 3) + 1);
    else if (type === "half_year") setPeriodValue(1);
    else setPeriodValue(0);
  };

  const getPeriodTitle = () => {
    if (periodType === "month")
      return `THÁNG ${periodValue} NĂM ${selectedYear}`;
    if (periodType === "quarter")
      return periodValue === 4
        ? `CẢ NĂM ${selectedYear}`
        : `QUÝ ${["I", "II", "III"][periodValue - 1]} NĂM ${selectedYear}`;
    if (periodType === "half_year")
      return `6 THÁNG ${periodValue === 1 ? "ĐẦU" : "CUỐI"} NĂM ${selectedYear}`;
    return `NĂM ${selectedYear}`;
  };

  const stats = useMemo(() => {
    let capUyVien = 0,
      chuaVaoDang = 0;
    let chCap1 = 0,
      chCap2 = 0,
      chCap3 = 0,
      chCap4 = 0,
      chCap5 = 0;
    let tbCap1 = 0,
      tbCap2 = 0;
    let chuyenDen = 0,
      chuyenDi = 0,
      daCapCMTSQ = 0,
      chuaCapCMTSQ = 0,
      khenThuong = 0,
      kyLuat = 0;

    const ranks: Record<string, number> = {
      "Thiếu úy": 0,
      "Trung úy": 0,
      "Thượng úy": 0,
      "Đại úy": 0,
      "Thiếu tá": 0,
      "Trung tá": 0,
      "Thượng tá": 0,
      "Đại tá": 0,
    };

    let totalSq = 0;
    let totalQncn = 0;

    soldiers.forEach((s: any) => {
      if (s.isDemobilized) return;
      if (!isUnitMatch(s.unit, filterUnit)) return;

      if (s.che_do === SoldierCategory.QNCN) {
        totalQncn++;
        return;
      }
      if (s.che_do !== SoldierCategory.SY_QUAN) return;

      totalSq++;

      if (
        s.party_position &&
        s.party_position.toLowerCase() !== "đảng viên" &&
        s.party_position.trim() !== ""
      )
        capUyVien++;
      if (!s.party_date || s.party_date.trim() === "") chuaVaoDang++;

      const pos = (s.position || "").toLowerCase();

      // Chỉ huy cấp 1: Lữ đoàn
      if (
        pos.includes("lữ đoàn") ||
        pos.includes("lữ trưởng") ||
        pos.includes("chính ủy")
      ) {
        chCap1++;
      }
      // Chỉ huy cấp 2: Tiểu đoàn
      else if (pos.includes("tiểu đoàn")) {
        chCap2++;
      }
      // Chỉ huy cấp 3: Đại đội
      else if (pos.includes("đại đội")) {
        chCap3++;
      }
      // Chỉ huy cấp 4: Trung đội
      else if (pos.includes("trung đội")) {
        chCap4++;
      }
      // Chỉ huy cấp 5: Tiểu đội / Khẩu đội
      else if (
        pos.includes("tiểu đội") ||
        pos.includes("khẩu đội") ||
        pos.includes("trưởng xe")
      ) {
        chCap5++;
      }
      // Trưởng Ban/cấp 1: Trưởng ban, trưởng phòng, chủ nhiệm
      else if (
        (pos.includes("trưởng ban") ||
          pos.includes("trưởng phòng") ||
          pos.includes("chủ nhiệm")) &&
        !pos.includes("phó")
      ) {
        tbCap1++;
      }
      // Trưởng Ban/cấp 2: Phó ban, phó trưởng phòng, phó chủ nhiệm
      else if (
        pos.includes("phó") &&
        (pos.includes("ban") ||
          pos.includes("phòng") ||
          pos.includes("chủ nhiệm"))
      ) {
        tbCap2++;
      }

      const rankStr = (s.rank || "").trim();
      if (ranks[rankStr] !== undefined) ranks[rankStr]++;

      const hasCMTSQ =
        (s.service_id && s.service_id.trim() !== "") ||
        (s.id_card_num && s.id_card_num.trim() !== "");
      if (hasCMTSQ) daCapCMTSQ++;
      else chuaCapCMTSQ++;

      const hasReward =
        (s.reward && s.reward.trim() !== "") ||
        (s.party_reward_discipline &&
          s.party_reward_discipline.toLowerCase().includes("khen"));
      const hasDiscipline =
        (s.discipline && s.discipline.trim() !== "") ||
        (s.party_reward_discipline &&
          s.party_reward_discipline.toLowerCase().includes("kỷ luật"));
      if (hasReward) khenThuong++;
      if (hasDiscipline) kyLuat++;

      if (s.party_transfer_status === "Chuyển đến") chuyenDen++;
      if (s.party_transfer_status === "Chuyển đi") chuyenDi++;
    });

    return {
      totalSq,
      totalQncn,
      capUyVien,
      chuaVaoDang,
      chCap1,
      chCap2,
      chCap3,
      chCap4,
      chCap5,
      tbCap1,
      tbCap2,
      ranks,
      chuyenDen,
      chuyenDi,
      daCapCMTSQ,
      chuaCapCMTSQ,
      khenThuong,
      kyLuat,
    };
  }, [soldiers, filterUnit]);

  // Data biểu đồ: cơ cấu cấp bậc sĩ quan
  const rankChartData = useMemo(
    () =>
      Object.entries(stats.ranks)
        .map(([rank, count]) => ({ rank, count }))
        .filter((d) => d.count > 0),
    [stats],
  );

  // Các chỉ số độc lập; không biểu diễn chúng như các phần của cùng một tổng.
  const indicatorChartData = useMemo(
    () =>
      [
        { name: "Cấp ủy viên", value: stats.capUyVien, color: "#facc15" },
        { name: "Chưa vào Đảng", value: stats.chuaVaoDang, color: "#ef4444" },
        { name: "Được khen thưởng", value: stats.khenThuong, color: "#22c55e" },
        { name: "Bị kỷ luật", value: stats.kyLuat, color: "#f97316" },
      ].filter((d) => d.value > 0),
    [stats],
  );

  // Các cấp chức vụ được thống kê độc lập trong nhóm chỉ huy / trưởng ban.
  const cmdChartData = useMemo(
    () =>
      [
        { name: "CH cấp 1", value: stats.chCap1, color: "#facc15" },
        { name: "CH cấp 2", value: stats.chCap2, color: "#3b82f6" },
        { name: "CH cấp 3", value: stats.chCap3, color: "#22c55e" },
        { name: "CH cấp 4", value: stats.chCap4, color: "#a855f7" },
        { name: "CH cấp 5", value: stats.chCap5, color: "#f97316" },
        { name: "TB cấp 1", value: stats.tbCap1, color: "#06b6d4" },
        { name: "TB cấp 2", value: stats.tbCap2, color: "#ef4444" },
      ].filter((d) => d.value > 0),
    [stats],
  );

  const listToDisplay = useMemo(() => {
    if (!selectedCategory) return [];
    return soldiers.filter((s: any) => {
      if (s.isDemobilized) return false;
      if (!isUnitMatch(s.unit, filterUnit)) return false;

      const pos = (s.position || "").toLowerCase();
      const rankStr = (s.rank || "").trim();
      const hasReward =
        (s.reward && s.reward.trim() !== "") ||
        (s.party_reward_discipline &&
          s.party_reward_discipline.toLowerCase().includes("khen"));
      const hasDiscipline =
        (s.discipline && s.discipline.trim() !== "") ||
        (s.party_reward_discipline &&
          s.party_reward_discipline.toLowerCase().includes("kỷ luật"));
      const hasCMTSQ =
        (s.service_id && s.service_id.trim() !== "") ||
        (s.id_card_num && s.id_card_num.trim() !== "");

      switch (selectedCategory) {
        case "Tổng số Sĩ quan":
          return s.che_do === SoldierCategory.SY_QUAN;
        case "Tổng số QNCN":
          return s.che_do === SoldierCategory.QNCN;
        case "Cấp ủy viên":
          return (
            s.che_do === SoldierCategory.SY_QUAN &&
            s.party_position &&
            s.party_position.toLowerCase() !== "đảng viên" &&
            s.party_position.trim() !== ""
          );
        case "Chưa là Đảng viên":
          return (
            s.che_do === SoldierCategory.SY_QUAN &&
            (!s.party_date || s.party_date.trim() === "")
          );

        case "Chỉ huy cấp 1":
          return (
            s.che_do === SoldierCategory.SY_QUAN &&
            (pos.includes("lữ đoàn") ||
              pos.includes("lữ trưởng") ||
              pos.includes("chính ủy"))
          );
        case "Chỉ huy cấp 2":
          return (
            s.che_do === SoldierCategory.SY_QUAN && pos.includes("tiểu đoàn")
          );
        case "Chỉ huy cấp 3":
          return (
            s.che_do === SoldierCategory.SY_QUAN && pos.includes("đại đội")
          );
        case "Chỉ huy cấp 4":
          return (
            s.che_do === SoldierCategory.SY_QUAN && pos.includes("trung đội")
          );
        case "Chỉ huy cấp 5":
          return (
            s.che_do === SoldierCategory.SY_QUAN &&
            (pos.includes("tiểu đội") ||
              pos.includes("khẩu đội") ||
              pos.includes("trưởng xe"))
          );
        case "Trưởng Ban/cấp 1":
          return (
            s.che_do === SoldierCategory.SY_QUAN &&
            (pos.includes("trưởng ban") ||
              pos.includes("trưởng phòng") ||
              pos.includes("chủ nhiệm")) &&
            !pos.includes("phó")
          );
        case "Trưởng Ban/cấp 2":
          return (
            s.che_do === SoldierCategory.SY_QUAN &&
            pos.includes("phó") &&
            (pos.includes("ban") ||
              pos.includes("phòng") ||
              pos.includes("chủ nhiệm"))
          );

        case "Đã cấp CMTSQ":
          return s.che_do === SoldierCategory.SY_QUAN && hasCMTSQ;
        case "Chưa cấp CMTSQ":
          return s.che_do === SoldierCategory.SY_QUAN && !hasCMTSQ;
        case "Chuyển đến":
          return (
            s.che_do === SoldierCategory.SY_QUAN &&
            s.party_transfer_status === "Chuyển đến"
          );
        case "Chuyển đi":
          return (
            s.che_do === SoldierCategory.SY_QUAN &&
            s.party_transfer_status === "Chuyển đi"
          );
        case "Được khen thưởng":
          return s.che_do === SoldierCategory.SY_QUAN && hasReward;
        case "Bị kỷ luật":
          return s.che_do === SoldierCategory.SY_QUAN && hasDiscipline;
        default:
          return (
            s.che_do === SoldierCategory.SY_QUAN && rankStr === selectedCategory
          );
      }
    });
  }, [selectedCategory, soldiers, filterUnit]);

  const officersListForEval = useMemo(() => {
    return officers.filter((s: any) => {
      const matchUnit = isUnitMatch(s.unit, filterUnit);
      const matchSearch = JSON.stringify(s)
        .toLowerCase()
        .includes(searchTerm.toLowerCase());
      return matchUnit && matchSearch;
    });
  }, [officers, searchTerm, filterUnit]);

  const getEvaluation = (uniqueId: string) => {
    return officerEvaluations.find(
      (e: any) =>
        String(e.service_id) === String(uniqueId) &&
        e.period_type === periodType &&
        Number(e.period_value) === Number(periodValue) &&
        Number(e.year) === Number(selectedYear),
    );
  };

  const updateEval = (uniqueId: string, updates: any) => {
    setOfficerEvaluations((prev: any[]) => {
      const idx = prev.findIndex(
        (e: any) =>
          String(e.service_id) === String(uniqueId) &&
          e.period_type === periodType &&
          Number(e.period_value) === Number(periodValue) &&
          Number(e.year) === Number(selectedYear),
      );
      if (idx > -1) {
        const newEvals = [...prev];
        newEvals[idx] = { ...newEvals[idx], ...updates };
        return newEvals;
      } else {
        return [
          ...prev,
          {
            service_id: uniqueId,
            year: Number(selectedYear),
            period_type: periodType,
            period_value: Number(periodValue),
            classification: OfficerClassification.TOT,
            reason_detail: "",
            ...updates,
          },
        ];
      }
    });
  };

  const handleCopyFromPreviousPeriod = () => {
    let prevPeriodValue = periodValue;
    let prevYear = selectedYear;

    if (periodType === "month") {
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
    } else if (periodType === "half_year") {
      if (periodValue > 1) {
        prevPeriodValue = periodValue - 1;
      } else {
        prevPeriodValue = 2;
        prevYear = selectedYear - 1;
      }
    } else if (periodType === "year") {
      prevYear = selectedYear - 1;
    }

    const prevPeriodTitle =
      periodType === "month"
        ? `Tháng ${prevPeriodValue} Năm ${prevYear}`
        : periodType === "quarter"
          ? `Quý ${prevPeriodValue} Năm ${prevYear}`
          : periodType === "half_year"
            ? `6 Tháng ${prevPeriodValue === 1 ? "Đầu" : "Cuối"} Năm ${prevYear}`
            : `Năm ${prevYear}`;

    const prevEvals = officerEvaluations.filter(
      (e: any) =>
        e.period_type === periodType &&
        Number(e.period_value) === Number(prevPeriodValue) &&
        Number(e.year) === Number(prevYear),
    );

    if (prevEvals.length === 0) {
      alert(
        `Không tìm thấy dữ liệu đánh giá của chu kỳ trước (${prevPeriodTitle}) để sao chép!`,
      );
      return;
    }

    if (
      !window.confirm(
        `Bạn có chắc chắn muốn sao chép toàn bộ kết quả đánh giá Cán bộ từ ${prevPeriodTitle} sang chu kỳ hiện tại không? (Chỉ ghi đè lên các bản ghi chưa đánh giá hoặc đang ở kết quả mặc định chưa ghi chú)`,
      )
    ) {
      return;
    }

    setOfficerEvaluations((prev: any[]) => {
      let nextEvals = [...prev];

      prevEvals.forEach((prevEval: any) => {
        const curIdx = nextEvals.findIndex(
          (e) =>
            String(e.service_id) === String(prevEval.service_id) &&
            e.period_type === periodType &&
            Number(e.period_value) === Number(periodValue) &&
            Number(e.year) === Number(selectedYear),
        );

        const copiedItem = {
          ...prevEval,
          year: Number(selectedYear),
          period_value: Number(periodValue),
        };

        if (curIdx > -1) {
          const curEval = nextEvals[curIdx];
          const isDefault =
            curEval.classification === OfficerClassification.TOT &&
            (!curEval.reason_detail || curEval.reason_detail.trim() === "");
          if (isDefault) {
            nextEvals[curIdx] = copiedItem;
          }
        } else {
          nextEvals.push(copiedItem);
        }
      });

      return nextEvals;
    });

    alert(`Sao chép dữ liệu đánh giá Cán bộ từ ${prevPeriodTitle} thành công!`);
  };

  const handleExportExcel = () => {
    const timeTitle = getPeriodTitle();
    const exportData = officersListForEval.map((s: any, index: number) => {
      const ev = getEvaluation(s.id);
      return {
        STT: index + 1,
        "Họ và tên": s.fullname_birth,
        "Đơn vị": s.unit,
        "Cấp bậc": s.rank,
        "Chức vụ": s.position || "",
        "Thời gian": timeTitle,
        "Kết quả đánh giá": ev?.classification || "Hoàn thành tốt nhiệm vụ",
        "Lý do / Ghi chú": ev?.reason_detail || "",
      };
    });
    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "DanhGiaCanBo");
    XLSX.writeFile(wb, `DanhGiaCanBo_${timeTitle.replace(/ /g, "_")}.xlsx`);
  };

  const handleExportWord = async () => {
    const timeTitle = getPeriodTitle();
    const tableRows = [
      new TableRow({
        children: [
          "STT",
          "Họ và tên",
          "Đơn vị - Chức vụ",
          "Kết quả đánh giá",
          "Lý do / Ghi chú",
        ].map(
          (text) =>
            new TableCell({
              children: [
                new Paragraph({
                  text,
                  alignment: AlignmentType.CENTER,
                  style: "Heading",
                }),
              ],
              shading: { fill: "E0E0E0" },
              verticalAlign: "center",
            }),
        ),
      }),
    ];

    officersListForEval.forEach((s: any, index: number) => {
      const ev = getEvaluation(s.id);
      tableRows.push(
        new TableRow({
          children: [
            index + 1,
            s.fullname_birth.toUpperCase(),
            `${s.unit || ""} - ${s.position || ""}`,
            ev?.classification || "Hoàn thành tốt nhiệm vụ",
            ev?.reason_detail || "",
          ].map(
            (text: any) =>
              new TableCell({
                children: [new Paragraph({ text: String(text) })],
                verticalAlign: "center",
              }),
          ),
        }),
      );
    });

    const doc = new Document({
      sections: [
        {
          properties: {},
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
              text: `BÁO CÁO ĐÁNH GIÁ CÁN BỘ`,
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
    saveAs(blob, `BaoCao_CanBo_${timeTitle.replace(/ /g, "_")}.docx`);
  };

  return (
    <div className="space-y-6 relative animate-in fade-in duration-500 font-sans">
      <div className="flex flex-col xl:flex-row justify-between gap-4 items-start xl:items-center bg-white/10 backdrop-blur-md p-4 rounded-[2rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)] relative z-20">
        <div className="flex bg-white/5 p-1 rounded-xl w-full xl:w-auto border border-white/10 shrink-0">
          <button
            onClick={() => {
              setActiveTab("stats");
              setSelectedCategory(null);
            }}
            className={`flex-1 xl:flex-none flex justify-center items-center gap-2 px-6 py-3 rounded-lg font-black text-xs uppercase transition-all ${activeTab === "stats" ? "bg-yellow-400/20 text-yellow-400 border border-yellow-400/50 shadow-[0_0_15px_rgba(250,204,21,0.3)]" : "text-white hover:text-white"}`}
          >
            <PieChart size={16} /> Thống kê
          </button>
          <button
            onClick={() => setActiveTab("eval")}
            className={`flex-1 xl:flex-none flex justify-center items-center gap-2 px-6 py-3 rounded-lg font-black text-xs uppercase transition-all ${activeTab === "eval" ? "bg-yellow-400/20 text-yellow-400 border border-yellow-400/50 shadow-[0_0_15px_rgba(250,204,21,0.3)]" : "text-white hover:text-white"}`}
          >
            <ShieldAlert size={16} /> Đánh giá
          </button>
        </div>

        <div className="flex flex-wrap gap-2 w-full xl:w-auto flex-1 justify-end">
          <select
            value={filterUnit}
            onChange={(e) => {
              setFilterUnit(e.target.value);
              setSelectedCategory(null);
            }}
            className="px-5 py-3 rounded-xl border border-white/20 bg-black/60 text-yellow-400 text-xs font-bold outline-none cursor-pointer appearance-none truncate max-w-[200px] shadow-inner"
          >
            <option value="ALL">Đơn vị: Tất cả</option>
            {unitFilterOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          {activeTab === "eval" && (
            <div className="flex-1 flex items-center bg-white/10 border border-white/20 rounded-xl px-4 py-3 shadow-inner focus-within:border-yellow-400/50 transition-colors min-w-[150px]">
              <input
                type="text"
                placeholder="Tìm tên cán bộ..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-transparent text-white text-xs font-bold outline-none placeholder-gray-500"
              />
            </div>
          )}
        </div>

        {activeTab === "eval" && (
          <div className="flex gap-2 bg-white/10 p-2 rounded-2xl border border-white/20 font-black text-xs shadow-inner text-yellow-400 w-full xl:w-auto justify-center shrink-0">
            <Calendar className="w-5 h-5 ml-2 mt-2 opacity-80" />
            <select
              value={periodType}
              onChange={handlePeriodTypeChange}
              className="outline-none bg-transparent cursor-pointer p-2 hover:text-white appearance-none transition-colors"
            >
              <option value="month" className="bg-gray-900 text-white">
                Đánh giá Tháng
              </option>
              <option value="quarter" className="bg-gray-900 text-white">
                Đánh giá Quý
              </option>
              <option value="half_year" className="bg-gray-900 text-white">
                Đánh giá 6 Tháng
              </option>
              <option value="year" className="bg-gray-900 text-white">
                Đánh giá Năm
              </option>
            </select>
            <div className="w-px bg-white/20 h-6 my-auto"></div>

            {periodType === "month" && (
              <select
                value={periodValue}
                onChange={(e) => setPeriodValue(Number(e.target.value))}
                className="outline-none bg-transparent cursor-pointer p-2 hover:text-white appearance-none transition-colors"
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
                className="outline-none bg-transparent cursor-pointer p-2 hover:text-white appearance-none transition-colors"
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
            {periodType === "half_year" && (
              <select
                value={periodValue}
                onChange={(e) => setPeriodValue(Number(e.target.value))}
                className="outline-none bg-transparent cursor-pointer p-2 hover:text-white appearance-none transition-colors"
              >
                <option value={1} className="bg-gray-900 text-white">
                  6 Tháng Đầu
                </option>
                <option value={2} className="bg-gray-900 text-white">
                  6 Tháng Cuối
                </option>
              </select>
            )}

            <div className="w-px bg-white/20 h-6 my-auto"></div>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="outline-none bg-transparent cursor-pointer p-2 hover:text-white appearance-none transition-colors"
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

      {activeTab === "stats" ? (
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 order-1">
            <div className="bg-white/10 backdrop-blur-md p-8 rounded-[2.5rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)]">
              <h4 className="text-yellow-400 font-black uppercase tracking-widest text-sm mb-6 flex items-center gap-2">
                <Users size={18} /> CHẤT LƯỢNG CHÍNH TRỊ
              </h4>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <StatBox
                    label="Tổng số Sĩ quan"
                    value={stats.totalSq}
                    highlight
                    active={selectedCategory === "Tổng số Sĩ quan"}
                    onClick={() =>
                      setSelectedCategory(
                        selectedCategory === "Tổng số Sĩ quan"
                          ? null
                          : "Tổng số Sĩ quan",
                      )
                    }
                  />
                  <StatBox
                    label="Tổng số QNCN"
                    value={stats.totalQncn}
                    highlight
                    active={selectedCategory === "Tổng số QNCN"}
                    onClick={() =>
                      setSelectedCategory(
                        selectedCategory === "Tổng số QNCN"
                          ? null
                          : "Tổng số QNCN",
                      )
                    }
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <StatBox
                    label="Cấp ủy viên"
                    value={stats.capUyVien}
                    active={selectedCategory === "Cấp ủy viên"}
                    onClick={() =>
                      setSelectedCategory(
                        selectedCategory === "Cấp ủy viên"
                          ? null
                          : "Cấp ủy viên",
                      )
                    }
                  />
                  <StatBox
                    label="Chưa là Đảng viên"
                    value={stats.chuaVaoDang}
                    active={selectedCategory === "Chưa là Đảng viên"}
                    onClick={() =>
                      setSelectedCategory(
                        selectedCategory === "Chưa là Đảng viên"
                          ? null
                          : "Chưa là Đảng viên",
                      )
                    }
                  />
                </div>
              </div>
            </div>

            <div className="bg-white/10 backdrop-blur-md p-8 rounded-[2.5rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)] lg:col-span-2">
              <h4 className="text-yellow-400 font-black uppercase tracking-widest text-sm mb-6">
                CƠ CẤU CHỨC VỤ CHỈ HUY
              </h4>
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
                <StatBox
                  label="Chỉ huy cấp 1"
                  value={stats.chCap1}
                  active={selectedCategory === "Chỉ huy cấp 1"}
                  onClick={() =>
                    setSelectedCategory(
                      selectedCategory === "Chỉ huy cấp 1"
                        ? null
                        : "Chỉ huy cấp 1",
                    )
                  }
                />
                <StatBox
                  label="Chỉ huy cấp 2"
                  value={stats.chCap2}
                  active={selectedCategory === "Chỉ huy cấp 2"}
                  onClick={() =>
                    setSelectedCategory(
                      selectedCategory === "Chỉ huy cấp 2"
                        ? null
                        : "Chỉ huy cấp 2",
                    )
                  }
                />
                <StatBox
                  label="Chỉ huy cấp 3"
                  value={stats.chCap3}
                  active={selectedCategory === "Chỉ huy cấp 3"}
                  onClick={() =>
                    setSelectedCategory(
                      selectedCategory === "Chỉ huy cấp 3"
                        ? null
                        : "Chỉ huy cấp 3",
                    )
                  }
                />
                <StatBox
                  label="Chỉ huy cấp 4"
                  value={stats.chCap4}
                  active={selectedCategory === "Chỉ huy cấp 4"}
                  onClick={() =>
                    setSelectedCategory(
                      selectedCategory === "Chỉ huy cấp 4"
                        ? null
                        : "Chỉ huy cấp 4",
                    )
                  }
                />
                <StatBox
                  label="Chỉ huy cấp 5"
                  value={stats.chCap5}
                  active={selectedCategory === "Chỉ huy cấp 5"}
                  onClick={() =>
                    setSelectedCategory(
                      selectedCategory === "Chỉ huy cấp 5"
                        ? null
                        : "Chỉ huy cấp 5",
                    )
                  }
                />
                <StatBox
                  label="Trưởng Ban/cấp 1"
                  value={stats.tbCap1}
                  active={selectedCategory === "Trưởng Ban/cấp 1"}
                  onClick={() =>
                    setSelectedCategory(
                      selectedCategory === "Trưởng Ban/cấp 1"
                        ? null
                        : "Trưởng Ban/cấp 1",
                    )
                  }
                />
                <StatBox
                  label="Trưởng Ban/cấp 2"
                  value={stats.tbCap2}
                  active={selectedCategory === "Trưởng Ban/cấp 2"}
                  onClick={() =>
                    setSelectedCategory(
                      selectedCategory === "Trưởng Ban/cấp 2"
                        ? null
                        : "Trưởng Ban/cấp 2",
                    )
                  }
                />
              </div>
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-md p-8 rounded-[2.5rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)] order-3">
            <h4 className="text-yellow-400 font-black uppercase tracking-widest text-sm mb-6 flex items-center gap-2">
              <Activity size={18} /> THÔNG TIN QUẢN LÝ & BIẾN ĐỘNG
            </h4>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              <StatBox
                label="Đã cấp CMTSQ"
                value={stats.daCapCMTSQ}
                highlight
                active={selectedCategory === "Đã cấp CMTSQ"}
                onClick={() =>
                  setSelectedCategory(
                    selectedCategory === "Đã cấp CMTSQ" ? null : "Đã cấp CMTSQ",
                  )
                }
              />
              <StatBox
                label="Chưa cấp CMTSQ"
                value={stats.chuaCapCMTSQ}
                active={selectedCategory === "Chưa cấp CMTSQ"}
                onClick={() =>
                  setSelectedCategory(
                    selectedCategory === "Chưa cấp CMTSQ"
                      ? null
                      : "Chưa cấp CMTSQ",
                  )
                }
              />
              <StatBox
                label="Chuyển đến"
                value={stats.chuyenDen}
                active={selectedCategory === "Chuyển đến"}
                onClick={() =>
                  setSelectedCategory(
                    selectedCategory === "Chuyển đến" ? null : "Chuyển đến",
                  )
                }
              />
              <StatBox
                label="Chuyển đi"
                value={stats.chuyenDi}
                active={selectedCategory === "Chuyển đi"}
                onClick={() =>
                  setSelectedCategory(
                    selectedCategory === "Chuyển đi" ? null : "Chuyển đi",
                  )
                }
              />
              <StatBox
                label="Được khen thưởng"
                value={stats.khenThuong}
                active={selectedCategory === "Được khen thưởng"}
                onClick={() =>
                  setSelectedCategory(
                    selectedCategory === "Được khen thưởng"
                      ? null
                      : "Được khen thưởng",
                  )
                }
              />
              <StatBox
                label="Bị kỷ luật"
                value={stats.kyLuat}
                active={selectedCategory === "Bị kỷ luật"}
                onClick={() =>
                  setSelectedCategory(
                    selectedCategory === "Bị kỷ luật" ? null : "Bị kỷ luật",
                  )
                }
              />
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-md p-8 rounded-[2.5rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)] order-4">
            <h4 className="text-yellow-400 font-black uppercase tracking-widest text-sm mb-6">
              THỐNG KÊ CẤP BẬC QUÂN HÀM
            </h4>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
              {Object.entries(stats.ranks).map(([label, val]) => (
                <StatBox
                  key={label}
                  label={label}
                  value={val}
                  small
                  active={selectedCategory === label}
                  onClick={() =>
                    setSelectedCategory(
                      selectedCategory === label ? null : label,
                    )
                  }
                />
              ))}
            </div>
          </div>

          {/* ===== BIỂU ĐỒ THỐNG KÊ ===== */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 order-2">
            <div className="bg-white/10 backdrop-blur-md p-6 rounded-[2.5rem] border border-white/20 shadow-lg">
              <h4 className="text-yellow-400 font-black uppercase tracking-widest text-sm mb-4">
                Cơ cấu cấp bậc
              </h4>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={rankChartData}
                    margin={{ top: 5, right: 10, left: -20, bottom: 5 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="rgba(255,255,255,0.1)"
                    />
                    <XAxis
                      dataKey="rank"
                      tick={{ fill: "#fff", fontSize: 10 }}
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
                      fill="#facc15"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white/10 backdrop-blur-md p-6 rounded-[2.5rem] border border-white/20 shadow-lg">
              <h4 className="text-yellow-400 font-black uppercase tracking-widest text-sm mb-4">
                Chỉ số chính trị & thi đua
              </h4>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={indicatorChartData}
                    layout="vertical"
                    margin={{ top: 5, right: 10, left: 10, bottom: 5 }}
                  >
                    <CartesianGrid
                      horizontal={false}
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
                      dataKey="name"
                      width={110}
                      tick={{ fill: "#fff", fontSize: 10 }}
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
                    <Bar dataKey="value" name="Số lượng" radius={[0, 6, 6, 0]}>
                      {indicatorChartData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white/10 backdrop-blur-md p-6 rounded-[2.5rem] border border-white/20 shadow-lg lg:col-span-2">
              <h4 className="text-yellow-400 font-black uppercase tracking-widest text-sm mb-4">
                Cơ cấu Chỉ huy & Trưởng ban
              </h4>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <RePieChart>
                    <Pie
                      data={cmdChartData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={95}
                      innerRadius={45}
                      paddingAngle={3}
                      cornerRadius={6}
                    >
                      {cmdChartData.map((entry) => (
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
        </div>
      ) : (
        <div className="bg-white/10 backdrop-blur-md rounded-[2.5rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)] overflow-hidden relative z-0">
          <div className="overflow-x-auto min-h-[400px] custom-scrollbar">
            <table className="w-full text-left font-sans min-w-[800px]">
              <thead className="bg-white/5 text-[10px] font-black text-white uppercase border-b border-white/10 tracking-widest">
                <tr>
                  <th className="px-8 py-6">Cán bộ</th>
                  <th className="px-6 py-6 w-64">
                    Kết quả (
                    {periodType === "half_year"
                      ? "6 Tháng"
                      : periodType === "quarter"
                        ? "Quý"
                        : periodType === "month"
                          ? "Tháng"
                          : "Năm"}
                    )
                  </th>
                  <th className="px-6 py-6">Lý do / Ghi chú</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 font-bold text-white transition-colors">
                {officersListForEval.map((sol: any) => (
                  <OfficerEvaluationRow
                    key={sol.id}
                    sol={sol}
                    currentEval={getEvaluation(sol.id)}
                    onUpdate={updateEval}
                  />
                ))}
                {officersListForEval.length === 0 && (
                  <tr>
                    <td
                      colSpan={3}
                      className="px-8 py-10 text-center text-white italic text-sm"
                    >
                      Không có dữ liệu Sĩ quan.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="p-6 border-t border-white/10 bg-black/20 flex justify-between items-center">
            <p className="text-xs text-white font-bold uppercase tracking-wider">
              Tổng số Sĩ quan:{" "}
              <span className="text-yellow-400">
                {officersListForEval.length}
              </span>
            </p>
            <div className="flex gap-2">
              <button
                onClick={handleCopyFromPreviousPeriod}
                className="bg-white/5 hover:bg-purple-500/10 border border-white/10 hover:border-purple-400/50 text-purple-400 px-4 py-3 rounded-xl font-black text-xs uppercase flex items-center gap-2 backdrop-blur-md transition-all active:scale-95 hover:shadow-[0_0_15px_rgba(168,85,247,0.2)]"
              >
                <Calendar size={16} />{" "}
                <span className="hidden sm:inline">
                  Sao chép từ tháng trước
                </span>
              </button>
              <button
                onClick={handleExportWord}
                className="bg-white/5 hover:bg-blue-500/10 border border-white/10 hover:border-blue-400/50 text-blue-400 px-4 py-3 rounded-xl font-black text-xs uppercase flex items-center gap-2 backdrop-blur-md transition-all active:scale-95 hover:shadow-[0_0_15px_rgba(59,130,246,0.2)]"
              >
                <FileText size={16} />{" "}
                <span className="hidden sm:inline">Xuất Word</span>
              </button>
              <button
                onClick={handleExportExcel}
                className="bg-white/5 hover:bg-green-500/10 border border-white/10 hover:border-green-400/50 text-green-400 px-4 py-3 rounded-xl font-black text-xs uppercase flex items-center gap-2 backdrop-blur-md transition-all active:scale-95 hover:shadow-[0_0_15px_rgba(34,197,94,0.2)]"
              >
                <FileSpreadsheet size={16} />{" "}
                <span className="hidden sm:inline">Xuất Excel</span>
              </button>
              <button
                onClick={() => alert("Dữ liệu đã được lưu thành công!")}
                className="bg-white/5 hover:bg-red-500/10 border border-white/10 hover:border-red-400/50 text-red-400 px-4 py-3 rounded-xl font-black text-xs uppercase flex items-center gap-2 backdrop-blur-md transition-all active:scale-95 hover:shadow-[0_0_15px_rgba(239,68,68,0.2)]"
              >
                <Save size={16} />{" "}
                <span className="hidden sm:inline">Lưu Data</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DANH SÁCH CHI TIẾT (POPUP HIỂN THỊ NỔI LÊN SÁNG ĐẸP) */}
      {selectedCategory && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center bg-white/10 backdrop-blur-sm p-4 transition-all pl-80">
          <div className="bg-black/30 backdrop-blur-2xl border border-white/20 w-full max-w-4xl max-h-[80vh] rounded-[2.5rem] shadow-[0_15px_50px_0_rgba(0,0,0,0.7)] flex flex-col overflow-hidden animate-in zoom-in-95">
            {/* Phần Header sáng hơn (bg-white/5) */}
            <div className="flex justify-between items-center p-8 border-b border-white/10 bg-white/5 shrink-0">
              <div>
                <h4 className="font-black text-yellow-400 uppercase text-xl tracking-widest drop-shadow-md">
                  DANH SÁCH:{" "}
                  <span className="text-white">{selectedCategory}</span>
                </h4>
                <p className="text-xs font-bold text-white mt-1 uppercase tracking-wider">
                  Tổng số: {listToDisplay.length} quân nhân
                </p>
              </div>
              <button
                onClick={() => setSelectedCategory(null)}
                className="p-3 bg-red-500/20 hover:bg-red-500/40 text-red-400 rounded-full transition-colors border border-red-500/30 shadow-inner"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-8 overflow-y-auto custom-scrollbar flex-1 bg-transparent">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {listToDisplay.length > 0 ? (
                  listToDisplay.map((s: any) => (
                    /* Các thẻ quân nhân kính trắng mờ (bg-white/5) sáng sủa */
                    <div
                      key={s.id}
                      className="p-5 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-between gap-4 transition-all hover:bg-white/10 hover:border-yellow-400/50 shadow-sm group backdrop-blur-md"
                    >
                      <div className="flex items-center gap-4 overflow-hidden">
                        <div className="w-12 h-12 bg-black/20 rounded-xl flex items-center justify-center font-black text-yellow-400 border border-white/10 shadow-inner shrink-0 group-hover:border-yellow-400/50 group-hover:bg-yellow-400/10 transition-colors">
                          {s.fullname_birth.charAt(0)}
                        </div>
                        <div className="overflow-hidden">
                          <p className="font-black text-white uppercase text-sm truncate drop-shadow-md">
                            {s.fullname_birth}
                          </p>
                          <p className="text-[10px] text-white font-bold uppercase mt-1 truncate">
                            {s.rank} - {s.unit}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => setDetailSoldier(s)}
                        className="p-3 text-blue-400 bg-blue-500/10 border border-blue-500/30 rounded-xl hover:bg-blue-500/30 hover:text-white transition-all shadow-inner shrink-0"
                        title="Xem chi tiết"
                      >
                        <Eye size={18} />
                      </button>
                    </div>
                  ))
                ) : (
                  <div className="col-span-full text-center text-white italic text-sm py-12 font-bold bg-white/5 rounded-2xl border border-white/10">
                    Không có dữ liệu phù hợp.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* RENDER MODAL CHI TIẾT HỒ SƠ */}
      {detailSoldier && (
        <SoldierDetailModal
          soldier={detailSoldier}
          onClose={() => setDetailSoldier(null)}
        />
      )}
    </div>
  );
};

const StatBox = ({ label, value, highlight, active, onClick, small }: any) => (
  <button
    onClick={onClick}
    className={`w-full p-4 rounded-2xl border text-left transition-all duration-300 ${
      active
        ? "bg-yellow-400/20 border-yellow-400/50 shadow-[0_0_15px_rgba(250,204,21,0.3)] scale-[1.02] ring-2 ring-yellow-400/50"
        : highlight
          ? "bg-yellow-400/10 border-yellow-400/30 hover:bg-yellow-400/20"
          : "bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/30"
    } flex flex-col justify-center cursor-pointer relative overflow-hidden`}
  >
    {active && (
      <div className="absolute inset-0 bg-gradient-to-tr from-yellow-400/10 to-transparent pointer-events-none"></div>
    )}
    <p
      className={`text-[10px] font-bold uppercase tracking-wider mb-2 z-10 transition-colors ${active || highlight ? "text-yellow-400" : "text-white group-hover:text-white"}`}
    >
      {label}
    </p>
    <p
      className={`${small ? "text-2xl" : "text-3xl"} font-black text-white z-10 drop-shadow-md`}
    >
      {value}
    </p>
  </button>
);
