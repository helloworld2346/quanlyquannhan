import React, { useState, useMemo } from "react";
import {
  Soldier,
  SoldierCategory,
  Classification,
  EvalPeriodType,
} from "../types";
import {
  Calendar,
  Save,
  FileSpreadsheet,
  FileText,
  Settings,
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
import {
  isUnitMatch,
  buildUnitFilterOptions,
  flattenUnitNames,
} from "../unitHelper";

const StudyEvaluationRow = ({
  sol,
  currentEval,
  onUpdate,
  thresholds,
}: any) => {
  const scores = currentEval?.scores || {
    ban_sung: "",
    dieu_lenh: "",
    the_luc: "",
    giao_duc_chinh_tri: "",
    tu_tuong_dao_duc: "",
    khen_thuong_c1: "",
    khen_thuong_c2: "",
    khen_thuong_c3: "",
    mon_khac: "",
  };

  const normalizeScore = (val: any) => {
    if (val === "" || val === undefined || val === null) return 0;
    const num = parseFloat(String(val).replace(",", "."));
    if (isNaN(num)) return 0;
    // Tự động quy đổi nếu dữ liệu cũ đang ở hệ 100 (ví dụ 78, 80 thành 7.8, 8.0)
    if (num > 10) return +(num / 10).toFixed(1);
    return num;
  };

  const displayScore = (val: any) => {
    if (!val && val !== 0) return "";
    const num = parseFloat(String(val).replace(",", "."));
    if (!isNaN(num) && num > 10) return (num / 10).toFixed(1);
    return val;
  };

  const getAvg = (s: any) => {
    const val1 = normalizeScore(s.ban_sung);
    const val2 = normalizeScore(s.dieu_lenh);
    const val3 = normalizeScore(s.the_luc);
    const val4 = normalizeScore(s.giao_duc_chinh_tri);
    const val5 = normalizeScore(s.tu_tuong_dao_duc);
    const val6 = normalizeScore(s.khen_thuong_c1);
    const val7 = normalizeScore(s.khen_thuong_c2);
    const val8 = normalizeScore(s.khen_thuong_c3);
    const val9 = normalizeScore(s.mon_khac);
    return (val1 + val2 + val3 + val4 + val5 + val6 + val7 + val8 + val9) / 9;
  };

  const avg = getAvg(scores);
  const avgStr = avg.toFixed(1);

  const getClassification = (score: number) => {
    if (score < thresholds.htnv) return "Không hoàn thành nhiệm vụ";
    if (score < thresholds.httnv) return "HTNV";
    if (score < thresholds.htxsnv) return "HTTNV";
    return "HTXSNV";
  };

  const classification = getClassification(avg);

  const handleScoreChange = (field: string, val: string) => {
    const newScores = { ...scores, [field]: val };
    const newAvg = getAvg(newScores);
    const newClass = getClassification(newAvg);
    onUpdate(sol.id, { scores: newScores, classification: newClass });
  };

  return (
    <tr className="hover:bg-white/5 transition-colors border-b border-white/10 last:border-0 group">
      <td className="px-6 py-4 align-middle border-r border-white/10">
        <div className="font-black text-white uppercase text-sm drop-shadow-sm">
          {sol.fullname_birth}
        </div>
        <div className="text-[10px] text-yellow-500/80 font-black tracking-widest">
          {sol.unit || "---"} - {sol.service_id || "Chưa có SH"}
        </div>
      </td>

      {/* 9 CỘT ĐIỂM (THANG ĐIỂM 10) */}
      <td className="px-1 py-4 align-middle text-center">
        <input
          type="text"
          value={displayScore(scores.ban_sung)}
          onChange={(e) => handleScoreChange("ban_sung", e.target.value)}
          className="w-12 text-center text-xs font-bold border border-white/20 bg-white/10 text-white rounded-lg py-2 outline-none focus:border-yellow-400 transition-all placeholder-gray-500 mx-auto block relative z-10"
          placeholder="-"
          style={{ WebkitAppRegion: "no-drag" } as any}
        />
      </td>
      <td className="px-1 py-4 align-middle text-center">
        <input
          type="text"
          value={displayScore(scores.dieu_lenh)}
          onChange={(e) => handleScoreChange("dieu_lenh", e.target.value)}
          className="w-12 text-center text-xs font-bold border border-white/20 bg-white/10 text-white rounded-lg py-2 outline-none focus:border-yellow-400 transition-all placeholder-gray-500 mx-auto block relative z-10"
          placeholder="-"
          style={{ WebkitAppRegion: "no-drag" } as any}
        />
      </td>
      <td className="px-1 py-4 align-middle text-center">
        <input
          type="text"
          value={displayScore(scores.the_luc)}
          onChange={(e) => handleScoreChange("the_luc", e.target.value)}
          className="w-12 text-center text-xs font-bold border border-white/20 bg-white/10 text-white rounded-lg py-2 outline-none focus:border-yellow-400 transition-all placeholder-gray-500 mx-auto block relative z-10"
          placeholder="-"
          style={{ WebkitAppRegion: "no-drag" } as any}
        />
      </td>
      <td className="px-1 py-4 align-middle text-center">
        <input
          type="text"
          value={displayScore(scores.giao_duc_chinh_tri)}
          onChange={(e) =>
            handleScoreChange("giao_duc_chinh_tri", e.target.value)
          }
          className="w-12 text-center text-xs font-bold border border-white/20 bg-white/10 text-white rounded-lg py-2 outline-none focus:border-yellow-400 transition-all placeholder-gray-500 mx-auto block relative z-10"
          placeholder="-"
          style={{ WebkitAppRegion: "no-drag" } as any}
        />
      </td>
      <td className="px-1 py-4 align-middle text-center">
        <input
          type="text"
          value={displayScore(scores.tu_tuong_dao_duc)}
          onChange={(e) =>
            handleScoreChange("tu_tuong_dao_duc", e.target.value)
          }
          className="w-12 text-center text-xs font-bold border border-white/20 bg-white/10 text-white rounded-lg py-2 outline-none focus:border-yellow-400 transition-all placeholder-gray-500 mx-auto block relative z-10"
          placeholder="-"
          style={{ WebkitAppRegion: "no-drag" } as any}
        />
      </td>
      <td className="px-1 py-4 align-middle text-center">
        <input
          type="text"
          value={displayScore(scores.khen_thuong_c1)}
          onChange={(e) => handleScoreChange("khen_thuong_c1", e.target.value)}
          className="w-12 text-center text-xs font-bold border border-white/20 bg-white/10 text-white rounded-lg py-2 outline-none focus:border-yellow-400 transition-all placeholder-gray-500 mx-auto block relative z-10"
          placeholder="-"
          style={{ WebkitAppRegion: "no-drag" } as any}
        />
      </td>
      <td className="px-1 py-4 align-middle text-center">
        <input
          type="text"
          value={displayScore(scores.khen_thuong_c2)}
          onChange={(e) => handleScoreChange("khen_thuong_c2", e.target.value)}
          className="w-12 text-center text-xs font-bold border border-white/20 bg-white/10 text-white rounded-lg py-2 outline-none focus:border-yellow-400 transition-all placeholder-gray-500 mx-auto block relative z-10"
          placeholder="-"
          style={{ WebkitAppRegion: "no-drag" } as any}
        />
      </td>
      <td className="px-1 py-4 align-middle text-center">
        <input
          type="text"
          value={displayScore(scores.khen_thuong_c3)}
          onChange={(e) => handleScoreChange("khen_thuong_c3", e.target.value)}
          className="w-12 text-center text-xs font-bold border border-white/20 bg-white/10 text-white rounded-lg py-2 outline-none focus:border-yellow-400 transition-all placeholder-gray-500 mx-auto block relative z-10"
          placeholder="-"
          style={{ WebkitAppRegion: "no-drag" } as any}
        />
      </td>
      <td className="px-1 py-4 align-middle text-center">
        <input
          type="text"
          value={displayScore(scores.mon_khac)}
          onChange={(e) => handleScoreChange("mon_khac", e.target.value)}
          className="w-12 text-center text-xs font-bold border border-white/20 bg-white/10 text-white rounded-lg py-2 outline-none focus:border-yellow-400 transition-all placeholder-gray-500 mx-auto block relative z-10"
          placeholder="-"
          style={{ WebkitAppRegion: "no-drag" } as any}
        />
      </td>

      {/* ĐIỂM TRUNG BÌNH */}
      <td className="px-2 py-4 align-middle text-center border-l border-white/10 font-black text-sm text-yellow-400">
        {avgStr}
      </td>

      {/* KẾT QUẢ CHUNG */}
      <td className="px-4 py-4 align-middle border-l border-white/10 text-center">
        <span
          className={`text-[9px] font-black px-2.5 py-1.5 rounded-lg border uppercase tracking-wider block text-center min-w-[70px] ${
            classification === "HTXSNV"
              ? "text-green-400 bg-green-500/10 border-green-500/30"
              : classification === "HTTNV"
                ? "text-blue-400 bg-blue-500/10 border-blue-500/30"
                : classification === "HTNV"
                  ? "text-amber-400 bg-amber-500/10 border-amber-500/30"
                  : "text-red-400 bg-red-500/10 border-red-500/30"
          }`}
        >
          {classification}
        </span>
      </td>
    </tr>
  );
};

export const StudyEvaluationModule = ({
  soldiers,
  studyEvaluations,
  setStudyEvaluations,
  user,
  unitTree = [],
}: any) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterUnit, setFilterUnit] = useState("ALL");
  const [filterCategory, setFilterCategory] = useState("ALL");

  // --- BỘ LỌC THỜI GIAN MỚI ---
  const [periodType, setPeriodType] = useState<EvalPeriodType>("month");
  const [periodValue, setPeriodValue] = useState(new Date().getMonth() + 1);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1); // Dành cho Tuần
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  // --- CẤU HÌNH NGƯỠNG ĐIỂM TĐKT (THANG ĐIỂM 10) ---
  const [thresholds, setThresholds] = useState(() => {
    const saved = localStorage.getItem("qltt_tdkt_config");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.htxsnv > 10) {
          return { htxsnv: 8.0, httnv: 6.5, htnv: 5.0 };
        }
        return parsed;
      } catch (e) {
        // ignore
      }
    }
    return { htxsnv: 8.0, httnv: 6.5, htnv: 5.0 };
  });

  const [showConfig, setShowConfig] = useState(false);

  const handleThresholdChange = (key: string, val: number) => {
    const updated = { ...thresholds, [key]: val };
    setThresholds(updated);
    localStorage.setItem("qltt_tdkt_config", JSON.stringify(updated));
  };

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

  const getEvaluation = (uniqueId: string) => {
    return studyEvaluations.find((e: any) => {
      const matchBase =
        String(e.service_id) === String(uniqueId) &&
        e.period_type === periodType &&
        Number(e.period_value) === Number(periodValue) &&
        Number(e.year) === Number(selectedYear);
      if (periodType === "week")
        return matchBase && Number(e.month) === Number(selectedMonth);
      return matchBase;
    });
  };

  const updateEval = (uniqueId: string, updates: any) => {
    setStudyEvaluations((prev: any[]) => {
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
          scores: {
            ban_sung: "",
            dieu_lenh: "",
            the_luc: "",
            giao_duc_chinh_tri: "",
            tu_tuong_dao_duc: "",
            khen_thuong_c1: "",
            khen_thuong_c2: "",
            khen_thuong_c3: "",
            mon_khac: "",
          },
          classification: "HTNV",
          ...updates,
        };
        return [...prev, newItem];
      }
    });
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

    const prevEvals = studyEvaluations.filter((e: any) => {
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
        `Không tìm thấy dữ liệu đánh giá học tập của chu kỳ trước (${prevPeriodTitle}) để sao chép!`,
      );
      return;
    }

    if (
      !window.confirm(
        `Bạn có chắc chắn muốn sao chép toàn bộ kết quả học tập từ ${prevPeriodTitle} sang chu kỳ hiện tại không? (Chỉ ghi đè lên các quân nhân chưa được nhập kết quả điểm số hoặc đang ở kết quả mặc định)`,
      )
    ) {
      return;
    }

    setStudyEvaluations((prev: any[]) => {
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
            !curEval.scores || Object.values(curEval.scores).every((v) => !v);
          if (isDefault) {
            nextEvals[curIdx] = copiedItem;
          }
        } else {
          nextEvals.push(copiedItem);
        }
      });

      return nextEvals;
    });

    alert(`Sao chép dữ liệu học tập từ ${prevPeriodTitle} thành công!`);
  };

  const soldiersList = useMemo(() => {
    return soldiers.filter((s: any) => {
      if (s.isDemobilized) return false;
      const matchUnit = isUnitMatch(s.unit, filterUnit);
      const matchCategory =
        filterCategory === "ALL" || s.che_do === filterCategory;
      const matchSearch = JSON.stringify(s)
        .toLowerCase()
        .includes(searchTerm.toLowerCase());
      return matchUnit && matchCategory && matchSearch;
    });
  }, [soldiers, searchTerm, filterUnit, filterCategory]);

  const handleExportExcel = () => {
    const timeTitle = getPeriodTitle();
    const normalizeExportScore = (val: any) => {
      if (!val && val !== 0) return 0;
      const num = parseFloat(String(val).replace(",", "."));
      if (isNaN(num)) return 0;
      if (num > 10) return +(num / 10).toFixed(1);
      return num;
    };

    const formatExportScore = (val: any) => {
      if (!val && val !== 0) return "";
      const num = parseFloat(String(val).replace(",", "."));
      if (!isNaN(num) && num > 10) return (num / 10).toFixed(1);
      return val;
    };

    const exportData = soldiersList.map((s: any, index: number) => {
      const ev = getEvaluation(s.id);
      const scores = ev?.scores || {};

      const val1 = normalizeExportScore(scores.ban_sung);
      const val2 = normalizeExportScore(scores.dieu_lenh);
      const val3 = normalizeExportScore(scores.the_luc);
      const val4 = normalizeExportScore(scores.giao_duc_chinh_tri);
      const val5 = normalizeExportScore(scores.tu_tuong_dao_duc);
      const val6 = normalizeExportScore(scores.khen_thuong_c1);
      const val7 = normalizeExportScore(scores.khen_thuong_c2);
      const val8 = normalizeExportScore(scores.khen_thuong_c3);
      const val9 = normalizeExportScore(scores.mon_khac);
      const avg =
        (val1 + val2 + val3 + val4 + val5 + val6 + val7 + val8 + val9) / 9;

      let clas = "Không hoàn thành nhiệm vụ";
      if (avg >= thresholds.htxsnv) clas = "HTXSNV";
      else if (avg >= thresholds.httnv) clas = "HTTNV";
      else if (avg >= thresholds.htnv) clas = "HTNV";

      return {
        STT: index + 1,
        "Họ và tên": s.fullname_birth,
        "Đơn vị": s.unit,
        "Thời gian": timeTitle,
        "Bắn súng": formatExportScore(scores.ban_sung),
        "Điều lệnh": formatExportScore(scores.dieu_lenh),
        "Thể lực": formatExportScore(scores.the_luc),
        "Giáo dục chính trị": formatExportScore(scores.giao_duc_chinh_tri),
        "Tư tưởng, đạo đức": formatExportScore(scores.tu_tuong_dao_duc),
        "Khen thưởng cấp 1": formatExportScore(scores.khen_thuong_c1),
        "Khen thưởng cấp 2": formatExportScore(scores.khen_thuong_c2),
        "Khen thưởng cấp 3": formatExportScore(scores.khen_thuong_c3),
        Khác: formatExportScore(scores.mon_khac),
        "Điểm trung bình (Thang 10)": avg.toFixed(1),
        "Kết quả chung": ev?.classification || clas,
      };
    });
    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "KetQuaTDKT");
    XLSX.writeFile(wb, `KetQuaTDKT_${timeTitle.replace(/ /g, "_")}.xlsx`);
  };

  const handleExportWord = async () => {
    const timeTitle = getPeriodTitle();
    const tableRows = [
      new TableRow({
        children: [
          "STT",
          "Họ và tên",
          "Bắn súng",
          "Điều lệnh",
          "Thể lực",
          "GDCT",
          "Tư tưởng, đạo đức",
          "KT C1",
          "KT C2",
          "KT C3",
          "Khác",
          "Điểm TB",
          "Xếp loại",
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

    const normalizeExportScore = (val: any) => {
      if (!val && val !== 0) return 0;
      const num = parseFloat(String(val).replace(",", "."));
      if (isNaN(num)) return 0;
      if (num > 10) return +(num / 10).toFixed(1);
      return num;
    };

    const formatExportScore = (val: any) => {
      if (!val && val !== 0) return "";
      const num = parseFloat(String(val).replace(",", "."));
      if (!isNaN(num) && num > 10) return (num / 10).toFixed(1);
      return String(val);
    };

    soldiersList.forEach((s: any, index: number) => {
      const ev = getEvaluation(s.id);
      const scores = ev?.scores || {};

      const val1 = normalizeExportScore(scores.ban_sung);
      const val2 = normalizeExportScore(scores.dieu_lenh);
      const val3 = normalizeExportScore(scores.the_luc);
      const val4 = normalizeExportScore(scores.giao_duc_chinh_tri);
      const val5 = normalizeExportScore(scores.tu_tuong_dao_duc);
      const val6 = normalizeExportScore(scores.khen_thuong_c1);
      const val7 = normalizeExportScore(scores.khen_thuong_c2);
      const val8 = normalizeExportScore(scores.khen_thuong_c3);
      const val9 = normalizeExportScore(scores.mon_khac);
      const avg =
        (val1 + val2 + val3 + val4 + val5 + val6 + val7 + val8 + val9) / 9;

      let clas = "Không hoàn thành nhiệm vụ";
      if (avg >= thresholds.htxsnv) clas = "HTXSNV";
      else if (avg >= thresholds.httnv) clas = "HTTNV";
      else if (avg >= thresholds.htnv) clas = "HTNV";

      tableRows.push(
        new TableRow({
          children: [
            index + 1,
            s.fullname_birth.toUpperCase(),
            formatExportScore(scores.ban_sung),
            formatExportScore(scores.dieu_lenh),
            formatExportScore(scores.the_luc),
            formatExportScore(scores.giao_duc_chinh_tri),
            formatExportScore(scores.tu_tuong_dao_duc),
            formatExportScore(scores.khen_thuong_c1),
            formatExportScore(scores.khen_thuong_c2),
            formatExportScore(scores.khen_thuong_c3),
            formatExportScore(scores.mon_khac),
            avg.toFixed(1),
            ev?.classification || clas,
          ].map(
            (text: any) =>
              new TableCell({
                children: [
                  new Paragraph({
                    text: String(text),
                    alignment: AlignmentType.CENTER,
                  }),
                ],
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
              text: `BÁO CÁO KẾT QUẢ BÌNH XÉT ĐÁNH GIÁ TĐKT QUÂN NHÂN`,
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
    saveAs(blob, `BaoCao_TDKT_${timeTitle.replace(/ /g, "_")}.docx`);
  };

  const isAdmin =
    user?.role === "admin" ||
    JSON.parse(localStorage.getItem("qltt_current_user") || "{}")?.role ===
      "admin";

  return (
    <div className="space-y-6 relative animate-in fade-in duration-500 font-sans">
      {/* HEADER BỘ LỌC */}
      <div
        className="flex flex-col xl:flex-row justify-between gap-4 items-start xl:items-center bg-white/10 backdrop-blur-md p-4 rounded-[2rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)] relative z-20"
        style={{ WebkitAppRegion: "no-drag" } as any}
      >
        <div className="flex flex-wrap gap-2 w-full xl:w-auto flex-1">
          <div className="flex-1 flex items-center bg-white/10 border border-white/20 rounded-xl px-4 py-3 shadow-inner focus-within:border-yellow-400/50 transition-colors min-w-[150px]">
            <input
              type="text"
              placeholder="Tìm kiếm..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-transparent text-white text-xs font-bold outline-none "
            />
          </div>
          <select
            value={filterUnit}
            onChange={(e) => setFilterUnit(e.target.value)}
            className="px-4 py-3 rounded-xl border border-white/20 bg-black/60 text-yellow-400 text-xs font-bold outline-none cursor-pointer appearance-none truncate max-w-[150px]"
          >
            <option value="ALL">Đơn vị: Tất cả</option>
            {unitFilterOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="px-4 py-3 rounded-xl border border-white/20 bg-black/60 text-yellow-400 text-xs font-bold outline-none cursor-pointer appearance-none truncate max-w-[150px]"
          >
            <option value="ALL">Đối tượng: Tất cả</option>
            {Object.values(SoldierCategory).map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          {isAdmin && (
            <button
              type="button"
              onClick={() => setShowConfig(!showConfig)}
              className="px-4 py-3 rounded-xl border border-white/20 bg-black/60 text-yellow-400 text-xs font-bold outline-none cursor-pointer flex items-center gap-2 hover:bg-white/10 transition-colors"
            >
              <Settings size={16} /> Cấu hình ngưỡng điểm
            </button>
          )}
        </div>

        {/* CỤM BỘ LỌC THỜI GIAN */}
        <div className="flex gap-2 bg-white/10 p-2 rounded-2xl border border-white/20 font-black text-xs shadow-inner text-yellow-400 w-full xl:w-auto justify-center shrink-0">
          <Calendar className="w-5 h-5 ml-2 mt-2 opacity-80" />

          <select
            value={periodType}
            onChange={handlePeriodTypeChange}
            className="outline-none bg-transparent cursor-pointer p-2 hover:text-white appearance-none transition-colors"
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
                className="outline-none bg-transparent cursor-pointer p-2 hover:text-white appearance-none transition-colors"
              >
                {[1, 2, 3, 4].map((w) => (
                  <option key={w} value={w} className="bg-gray-900 text-white">
                    Tuần {w}
                  </option>
                ))}
              </select>
              <div className="w-px bg-white/20 h-6 my-auto"></div>
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(Number(e.target.value))}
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
            </>
          )}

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
      </div>

      {/* KHU VỰC CẤU HÌNH NGƯỠNG ĐIỂM (COLLAPSIBLE) */}
      {isAdmin && showConfig && (
        <div className="bg-white/10 backdrop-blur-md p-6 rounded-[2rem] border border-white/20 shadow-lg space-y-4 animate-in slide-in-from-top duration-300">
          <h4 className="text-yellow-400 font-black text-xs uppercase tracking-widest border-b border-white/10 pb-2">
            Cấu hình ngưỡng điểm bình xét, đánh giá TĐKT (Thang điểm 10)
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-white">
            <div className="space-y-2">
              <label className="block text-white font-bold uppercase tracking-wider">
                Hoàn thành xuất sắc nhiệm vụ (HTXSNV) &ge;
              </label>
              <input
                type="number"
                min="0"
                max="10"
                step="0.1"
                value={thresholds.htxsnv}
                onChange={(e) =>
                  handleThresholdChange("htxsnv", Number(e.target.value))
                }
                className="w-full border border-white/20 bg-white/10 text-white rounded-lg px-4 py-2 outline-none focus:border-yellow-400 text-center font-bold"
              />
              <p className="text-[10px] text-white italic">
                Mặc định: 8.0 điểm trở lên
              </p>
            </div>
            <div className="space-y-2">
              <label className="block text-white font-bold uppercase tracking-wider">
                Hoàn thành tốt nhiệm vụ (HTTNV) &ge;
              </label>
              <input
                type="number"
                min="0"
                max="10"
                step="0.1"
                value={thresholds.httnv}
                onChange={(e) =>
                  handleThresholdChange("httnv", Number(e.target.value))
                }
                className="w-full border border-white/20 bg-white/10 text-white rounded-lg px-4 py-2 outline-none focus:border-yellow-400 text-center font-bold"
              />
              <p className="text-[10px] text-white italic">
                Mặc định: 6.5 điểm trở lên
              </p>
            </div>
            <div className="space-y-2">
              <label className="block text-white font-bold uppercase tracking-wider">
                Hoàn thành nhiệm vụ (HTNV) &ge;
              </label>
              <input
                type="number"
                min="0"
                max="10"
                step="0.1"
                value={thresholds.htnv}
                onChange={(e) =>
                  handleThresholdChange("htnv", Number(e.target.value))
                }
                className="w-full border border-white/20 bg-white/10 text-white rounded-lg px-4 py-2 outline-none focus:border-yellow-400 text-center font-bold"
              />
              <p className="text-[10px] text-white italic">
                Mặc định: 5.0 điểm trở lên (Dưới 5.0 là không hoàn thành)
              </p>
            </div>
          </div>
        </div>
      )}

      {/* CONTAINER BẢNG */}
      <div
        className="bg-white/10 backdrop-blur-md rounded-[2.5rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)] overflow-hidden relative z-10 transform-gpu"
        style={
          {
            transform: "translateZ(0)",
            WebkitAppRegion: "no-drag",
          } as React.CSSProperties
        }
      >
        <div className="overflow-x-auto min-h-[400px] custom-scrollbar">
          <table className="w-full text-left font-sans min-w-[1000px]">
            <thead className="bg-white/5 text-[10px] font-black text-white uppercase border-b border-white/10 tracking-widest">
              <tr>
                <th
                  className="px-6 py-4 border-r border-white/10 text-center"
                  rowSpan={2}
                >
                  Quân nhân
                </th>
                <th
                  className="px-2 py-3 text-center border-b border-white/10"
                  colSpan={9}
                >
                  KẾT QUẢ HỌC TẬP, RÈN LUYỆN (THANG ĐIỂM 10)
                </th>
                <th
                  className="px-2 py-4 w-24 border-l border-white/10 text-center"
                  rowSpan={2}
                >
                  Trung bình
                </th>
                <th
                  className="px-4 py-4 w-40 border-l border-white/10 text-center"
                  rowSpan={2}
                >
                  Kết quả
                </th>
              </tr>
              <tr>
                <th className="px-1 py-2 text-center text-[8px]">Bắn súng</th>
                <th className="px-1 py-2 text-center text-[8px]">Điều lệnh</th>
                <th className="px-1 py-2 text-center text-[8px]">Thể lực</th>
                <th className="px-1 py-2 text-center text-[8px]">GDCT</th>
                <th className="px-1 py-2 text-center text-[8px]">
                  Tư tưởng, đạo đức
                </th>
                <th className="px-1 py-2 text-center text-[8px]">
                  Khen thưởng C1
                </th>
                <th className="px-1 py-2 text-center text-[8px]">
                  Khen thưởng C2
                </th>
                <th className="px-1 py-2 text-center text-[8px]">
                  Khen thưởng C3
                </th>
                <th className="px-1 py-2 text-center text-[8px]">Khác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10 font-bold text-white transition-colors relative z-10">
              {soldiersList.map((sol: any) => (
                <StudyEvaluationRow
                  key={sol.id}
                  sol={sol}
                  currentEval={getEvaluation(sol.id)}
                  onUpdate={updateEval}
                  thresholds={thresholds}
                />
              ))}
            </tbody>
          </table>
        </div>

        <div
          className="p-6 border-t border-white/10 bg-black/20 flex justify-between items-center relative z-20"
          style={{ WebkitAppRegion: "no-drag" } as any}
        >
          <p className="text-xs text-white font-bold uppercase tracking-wider">
            Tổng số:{" "}
            <span className="text-yellow-400">{soldiersList.length}</span> đồng
            chí
          </p>

          <div className="flex gap-2">
            <button
              onClick={handleCopyFromPreviousPeriod}
              className="bg-white/5 hover:bg-purple-500/10 border border-white/10 hover:border-purple-400/50 text-purple-400 px-4 py-3 rounded-xl font-black text-xs uppercase flex items-center gap-2 backdrop-blur-md transition-all active:scale-95 hover:shadow-[0_0_15px_rgba(168,85,247,0.2)]"
            >
              <Calendar size={16} />{" "}
              <span className="hidden sm:inline">Sao chép từ chu kỳ trước</span>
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
    </div>
  );
};
