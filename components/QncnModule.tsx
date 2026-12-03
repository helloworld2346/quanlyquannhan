import React, { useState, useMemo } from "react";
import {
  Soldier,
  SoldierCategory,
  EvalPeriodType,
  QncnClassification,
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
  Wrench,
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

const QncnEvaluationRow = ({ sol, currentEval, onUpdate }: any) => {
  const classification = currentEval?.classification || QncnClassification.TOT;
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
          {sol.position || "Chưa rõ chức vụ"} {sol.cnqs ? `(${sol.cnqs})` : ""}
        </div>
      </td>
      <td className="px-6 py-4 align-middle">
        <select
          value={classification}
          onChange={handleSelectChange}
          className={`text-xs font-black p-3 rounded-xl border outline-none w-full cursor-pointer transition-all shadow-sm appearance-none ${
            classification === QncnClassification.XUAT_SAC
              ? "text-purple-400 bg-purple-500/10 border-purple-500/30"
              : classification === QncnClassification.TOT
                ? "text-green-400 bg-green-500/10 border-green-500/30"
                : classification === QncnClassification.HOAN_THANH
                  ? "text-blue-400 bg-blue-500/10 border-blue-500/30"
                  : "text-red-400 bg-red-500/10 border-red-500/30"
          }`}
        >
          {Object.values(QncnClassification).map((c) => (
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

export const QncnModule = ({
  soldiers,
  qncnEvaluations,
  setQncnEvaluations,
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

  const qncnList = useMemo(() => {
    return soldiers.filter(
      (s: Soldier) => s.che_do === SoldierCategory.QNCN && !s.isDemobilized,
    );
  }, [soldiers]);

  const availableUnits = useMemo(
    () =>
      Array.from(
        new Set([
          ...flattenUnitNames(unitTree),
          ...qncnList.map((s: Soldier) => s.unit).filter(Boolean), // giữ tên biến list hiện có
        ]),
      ),
    [qncnList, unitTree],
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
    let quanLy = 0,
      quanSu = 0,
      chinhTri = 0,
      hcKt = 0,
      khac = 0;
    let chuyenDen = 0,
      chuyenDi = 0,
      daCapCMT = 0,
      chuaCapCMT = 0,
      khenThuong = 0,
      kyLuat = 0;

    const ranks: Record<string, number> = {
      "Thiếu úy QNCN": 0,
      "Trung úy QNCN": 0,
      "Thượng úy QNCN": 0,
      "Đại úy QNCN": 0,
      "Thiếu tá QNCN": 0,
      "Trung tá QNCN": 0,
      "Thượng tá QNCN": 0,
    };

    qncnList.forEach((s: any) => {
      if (!isUnitMatch(s.unit, filterUnit)) return;

      if (
        s.party_position &&
        s.party_position.toLowerCase() !== "đảng viên" &&
        s.party_position.trim() !== ""
      )
        capUyVien++;
      if (!s.party_date || s.party_date.trim() === "") chuaVaoDang++;

      const roleStr = ((s.position || "") + " " + (s.cnqs || "")).toLowerCase();
      if (
        roleStr.includes("quản lý") ||
        roleStr.includes("chỉ huy") ||
        roleStr.includes("trưởng") ||
        roleStr.includes("phó")
      )
        quanLy++;
      else if (
        roleStr.includes("tham mưu") ||
        roleStr.includes("tác chiến") ||
        roleStr.includes("quân sự") ||
        roleStr.includes("huấn luyện") ||
        roleStr.includes("trinh sát")
      )
        quanSu++;
      else if (
        roleStr.includes("chính trị") ||
        roleStr.includes("tuyên huấn") ||
        roleStr.includes("tổ chức") ||
        roleStr.includes("dân vận") ||
        roleStr.includes("bảo vệ")
      )
        chinhTri++;
      else if (
        roleStr.includes("hậu cần") ||
        roleStr.includes("kỹ thuật") ||
        roleStr.includes("quân y") ||
        roleStr.includes("y sĩ") ||
        roleStr.includes("y tá") ||
        roleStr.includes("tài chính") ||
        roleStr.includes("xăng dầu") ||
        roleStr.includes("quân khí") ||
        roleStr.includes("xe máy") ||
        roleStr.includes("lái") ||
        roleStr.includes("thợ") ||
        roleStr.includes("sửa chữa") ||
        roleStr.includes("thủ quỹ") ||
        roleStr.includes("kế toán")
      )
        hcKt++;
      else khac++;

      const rankStr = (s.rank || "").toLowerCase();
      if (rankStr.includes("thiếu úy")) ranks["Thiếu úy QNCN"]++;
      else if (rankStr.includes("trung úy")) ranks["Trung úy QNCN"]++;
      else if (rankStr.includes("thượng úy")) ranks["Thượng úy QNCN"]++;
      else if (rankStr.includes("đại úy")) ranks["Đại úy QNCN"]++;
      else if (rankStr.includes("thiếu tá")) ranks["Thiếu tá QNCN"]++;
      else if (rankStr.includes("trung tá")) ranks["Trung tá QNCN"]++;
      else if (rankStr.includes("thượng tá")) ranks["Thượng tá QNCN"]++;

      const hasCMT =
        (s.service_id && s.service_id.trim() !== "") ||
        (s.id_card_num && s.id_card_num.trim() !== "");
      if (hasCMT) daCapCMT++;
      else chuaCapCMT++;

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

    const totalFiltered = qncnList.filter((s: any) =>
      isUnitMatch(s.unit, filterUnit),
    ).length;

    return {
      total: totalFiltered,
      capUyVien,
      chuaVaoDang,
      quanLy,
      quanSu,
      chinhTri,
      hcKt,
      khac,
      ranks,
      chuyenDen,
      chuyenDi,
      daCapCMT,
      chuaCapCMT,
      khenThuong,
      kyLuat,
    };
  }, [qncnList, filterUnit]);

  // Data biểu đồ: cơ cấu cấp bậc QNCN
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

  // Data biểu đồ: cơ cấu nhiệm vụ / chuyên ngành
  const roleChartData = useMemo(
    () =>
      [
        { name: "Quản lý / Chỉ huy", value: stats.quanLy, color: "#facc15" },
        { name: "Tham mưu Quân sự", value: stats.quanSu, color: "#3b82f6" },
        { name: "Công tác Chính trị", value: stats.chinhTri, color: "#22c55e" },
        { name: "Hậu cần - Kỹ thuật", value: stats.hcKt, color: "#a855f7" },
        { name: "Chuyên ngành khác", value: stats.khac, color: "#f97316" },
      ].filter((d) => d.value > 0),
    [stats],
  );

  const listToDisplay = useMemo(() => {
    if (!selectedCategory) return [];
    return qncnList.filter((s: any) => {
      if (!isUnitMatch(s.unit, filterUnit)) return false;

      const roleStr = ((s.position || "") + " " + (s.cnqs || "")).toLowerCase();
      const rankStr = (s.rank || "").toLowerCase();
      const hasReward =
        (s.reward && s.reward.trim() !== "") ||
        (s.party_reward_discipline &&
          s.party_reward_discipline.toLowerCase().includes("khen"));
      const hasDiscipline =
        (s.discipline && s.discipline.trim() !== "") ||
        (s.party_reward_discipline &&
          s.party_reward_discipline.toLowerCase().includes("kỷ luật"));
      const hasCMT =
        (s.service_id && s.service_id.trim() !== "") ||
        (s.id_card_num && s.id_card_num.trim() !== "");

      switch (selectedCategory) {
        case "Tổng số QNCN":
          return true;
        case "Cấp ủy viên":
          return (
            s.party_position &&
            s.party_position.toLowerCase() !== "đảng viên" &&
            s.party_position.trim() !== ""
          );
        case "Chưa là Đảng viên":
          return !s.party_date || s.party_date.trim() === "";
        case "Quản lý / Chỉ huy":
          return (
            roleStr.includes("quản lý") ||
            roleStr.includes("chỉ huy") ||
            roleStr.includes("trưởng") ||
            roleStr.includes("phó")
          );
        case "Tham mưu Quân sự":
          return (
            roleStr.includes("tham mưu") ||
            roleStr.includes("tác chiến") ||
            roleStr.includes("quân sự") ||
            roleStr.includes("huấn luyện") ||
            roleStr.includes("trinh sát")
          );
        case "Công tác Chính trị":
          return (
            roleStr.includes("chính trị") ||
            roleStr.includes("tuyên huấn") ||
            roleStr.includes("tổ chức") ||
            roleStr.includes("dân vận") ||
            roleStr.includes("bảo vệ")
          );
        case "Hậu cần - Kỹ thuật":
          return (
            roleStr.includes("hậu cần") ||
            roleStr.includes("kỹ thuật") ||
            roleStr.includes("quân y") ||
            roleStr.includes("y sĩ") ||
            roleStr.includes("y tá") ||
            roleStr.includes("tài chính") ||
            roleStr.includes("xăng dầu") ||
            roleStr.includes("quân khí") ||
            roleStr.includes("xe máy") ||
            roleStr.includes("lái") ||
            roleStr.includes("thợ") ||
            roleStr.includes("sửa chữa") ||
            roleStr.includes("thủ quỹ") ||
            roleStr.includes("kế toán")
          );
        case "Chuyên ngành khác":
          return !(
            roleStr.includes("quản lý") ||
            roleStr.includes("chỉ huy") ||
            roleStr.includes("trưởng") ||
            roleStr.includes("phó") ||
            roleStr.includes("tham mưu") ||
            roleStr.includes("tác chiến") ||
            roleStr.includes("quân sự") ||
            roleStr.includes("huấn luyện") ||
            roleStr.includes("trinh sát") ||
            roleStr.includes("chính trị") ||
            roleStr.includes("tuyên huấn") ||
            roleStr.includes("tổ chức") ||
            roleStr.includes("dân vận") ||
            roleStr.includes("bảo vệ") ||
            roleStr.includes("hậu cần") ||
            roleStr.includes("kỹ thuật") ||
            roleStr.includes("quân y") ||
            roleStr.includes("y sĩ") ||
            roleStr.includes("y tá") ||
            roleStr.includes("tài chính") ||
            roleStr.includes("xăng dầu") ||
            roleStr.includes("quân khí") ||
            roleStr.includes("xe máy") ||
            roleStr.includes("lái") ||
            roleStr.includes("thợ") ||
            roleStr.includes("sửa chữa") ||
            roleStr.includes("thủ quỹ") ||
            roleStr.includes("kế toán")
          );
        case "Đã cấp CMT QNCN":
          return hasCMT;
        case "Chưa cấp CMT QNCN":
          return !hasCMT;
        case "Chuyển đến":
          return s.party_transfer_status === "Chuyển đến";
        case "Chuyển đi":
          return s.party_transfer_status === "Chuyển đi";
        case "Được khen thưởng":
          return hasReward;
        case "Bị kỷ luật":
          return hasDiscipline;
        case "Thiếu úy QNCN":
          return rankStr.includes("thiếu úy");
        case "Trung úy QNCN":
          return rankStr.includes("trung úy");
        case "Thượng úy QNCN":
          return rankStr.includes("thượng úy");
        case "Đại úy QNCN":
          return rankStr.includes("đại úy");
        case "Thiếu tá QNCN":
          return rankStr.includes("thiếu tá");
        case "Trung tá QNCN":
          return rankStr.includes("trung tá");
        case "Thượng tá QNCN":
          return rankStr.includes("thượng tá");
        default:
          return false;
      }
    });
  }, [selectedCategory, qncnList, filterUnit]);

  const qncnListForEval = useMemo(() => {
    return qncnList.filter((s: any) => {
      const matchUnit = isUnitMatch(s.unit, filterUnit);
      const matchSearch = JSON.stringify(s)
        .toLowerCase()
        .includes(searchTerm.toLowerCase());
      return matchUnit && matchSearch;
    });
  }, [qncnList, searchTerm, filterUnit]);

  const getEvaluation = (uniqueId: string) => {
    return qncnEvaluations.find(
      (e: any) =>
        String(e.service_id) === String(uniqueId) &&
        e.period_type === periodType &&
        Number(e.period_value) === Number(periodValue) &&
        Number(e.year) === Number(selectedYear),
    );
  };

  const updateEval = (uniqueId: string, updates: any) => {
    setQncnEvaluations((prev: any[]) => {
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
            classification: QncnClassification.TOT,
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

    const prevEvals = qncnEvaluations.filter(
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
        `Bạn có chắc chắn muốn sao chép toàn bộ kết quả đánh giá QNCN từ ${prevPeriodTitle} sang chu kỳ hiện tại không? (Chỉ ghi đè lên các bản ghi chưa đánh giá hoặc đang ở kết quả mặc định chưa ghi chú)`,
      )
    ) {
      return;
    }

    setQncnEvaluations((prev: any[]) => {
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
            curEval.classification === QncnClassification.TOT &&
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

    alert(`Sao chép dữ liệu đánh giá QNCN từ ${prevPeriodTitle} thành công!`);
  };

  const handleExportExcel = () => {
    const timeTitle = getPeriodTitle();
    const exportData = qncnListForEval.map((s: any, index: number) => {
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
    XLSX.utils.book_append_sheet(wb, ws, "DanhGiaQNCN");
    XLSX.writeFile(wb, `DanhGiaQNCN_${timeTitle.replace(/ /g, "_")}.xlsx`);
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

    qncnListForEval.forEach((s: any, index: number) => {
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
              text: `BÁO CÁO ĐÁNH GIÁ QUÂN NHÂN CHUYÊN NGHIỆP`,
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
    saveAs(blob, `BaoCao_QNCN_${timeTitle.replace(/ /g, "_")}.docx`);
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
                placeholder="Tìm tên QNCN..."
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
                <StatBox
                  label="Tổng số QNCN"
                  value={stats.total}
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
              <h4 className="text-yellow-400 font-black uppercase tracking-widest text-sm mb-6 flex items-center gap-2">
                <Wrench size={18} /> CƠ CẤU NHIỆM VỤ / CHUYÊN NGÀNH
              </h4>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                <StatBox
                  label="Quản lý / Chỉ huy"
                  value={stats.quanLy}
                  active={selectedCategory === "Quản lý / Chỉ huy"}
                  onClick={() =>
                    setSelectedCategory(
                      selectedCategory === "Quản lý / Chỉ huy"
                        ? null
                        : "Quản lý / Chỉ huy",
                    )
                  }
                />
                <StatBox
                  label="Tham mưu Quân sự"
                  value={stats.quanSu}
                  active={selectedCategory === "Tham mưu Quân sự"}
                  onClick={() =>
                    setSelectedCategory(
                      selectedCategory === "Tham mưu Quân sự"
                        ? null
                        : "Tham mưu Quân sự",
                    )
                  }
                />
                <StatBox
                  label="Công tác Chính trị"
                  value={stats.chinhTri}
                  active={selectedCategory === "Công tác Chính trị"}
                  onClick={() =>
                    setSelectedCategory(
                      selectedCategory === "Công tác Chính trị"
                        ? null
                        : "Công tác Chính trị",
                    )
                  }
                />
                <StatBox
                  label="Hậu cần - Kỹ thuật"
                  value={stats.hcKt}
                  highlight
                  active={selectedCategory === "Hậu cần - Kỹ thuật"}
                  onClick={() =>
                    setSelectedCategory(
                      selectedCategory === "Hậu cần - Kỹ thuật"
                        ? null
                        : "Hậu cần - Kỹ thuật",
                    )
                  }
                />
                <StatBox
                  label="Chuyên ngành khác"
                  value={stats.khac}
                  active={selectedCategory === "Chuyên ngành khác"}
                  onClick={() =>
                    setSelectedCategory(
                      selectedCategory === "Chuyên ngành khác"
                        ? null
                        : "Chuyên ngành khác",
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
                label="Đã cấp CMT QNCN"
                value={stats.daCapCMT}
                highlight
                active={selectedCategory === "Đã cấp CMT QNCN"}
                onClick={() =>
                  setSelectedCategory(
                    selectedCategory === "Đã cấp CMT QNCN"
                      ? null
                      : "Đã cấp CMT QNCN",
                  )
                }
              />
              <StatBox
                label="Chưa cấp CMT QNCN"
                value={stats.chuaCapCMT}
                active={selectedCategory === "Chưa cấp CMT QNCN"}
                onClick={() =>
                  setSelectedCategory(
                    selectedCategory === "Chưa cấp CMT QNCN"
                      ? null
                      : "Chưa cấp CMT QNCN",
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
              THỐNG KÊ CẤP BẬC QUÂN HÀM QNCN
            </h4>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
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
                Cơ cấu cấp bậc QNCN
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
                Tỷ trọng nhiệm vụ / chuyên ngành
              </h4>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <RePieChart>
                    <Pie
                      data={roleChartData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={95}
                      innerRadius={45}
                      paddingAngle={3}
                      cornerRadius={6}
                    >
                      {roleChartData.map((entry) => (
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
        </div>
      ) : (
        <div className="bg-white/10 backdrop-blur-md rounded-[2.5rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)] overflow-hidden relative z-0">
          <div className="overflow-x-auto min-h-[400px] custom-scrollbar">
            <table className="w-full text-left font-sans min-w-[800px]">
              <thead className="bg-white/5 text-[10px] font-black text-white uppercase border-b border-white/10 tracking-widest">
                <tr>
                  <th className="px-8 py-6">QNCN</th>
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
                {qncnListForEval.map((sol: any) => (
                  <QncnEvaluationRow
                    key={sol.id}
                    sol={sol}
                    currentEval={getEvaluation(sol.id)}
                    onUpdate={updateEval}
                  />
                ))}
                {qncnListForEval.length === 0 && (
                  <tr>
                    <td
                      colSpan={3}
                      className="px-8 py-10 text-center text-white italic text-sm"
                    >
                      Không có dữ liệu Quân nhân chuyên nghiệp.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="p-6 border-t border-white/10 bg-black/20 flex justify-between items-center">
            <p className="text-xs text-white font-bold uppercase tracking-wider">
              Tổng số QNCN:{" "}
              <span className="text-yellow-400">{qncnListForEval.length}</span>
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
