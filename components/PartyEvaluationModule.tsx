import React, { useState, useMemo, useEffect, useCallback } from "react";
import {
  Soldier,
  SoldierCategory,
  EvalPeriodType,
  PartyClassification,
} from "../types";
import { Calendar, Save, FileSpreadsheet, FileText, Star } from "lucide-react";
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

// --- ROW ĐÁNH GIÁ ĐẢNG VIÊN (CÁ NHÂN) CÓ CHỐNG GIẬT LAG ---
const PartyEvaluationRow = React.memo(({ sol, currentEval, onUpdate }: any) => {
  const classification = currentEval?.classification || PartyClassification.TOT;
  const [localReason, setLocalReason] = useState(
    currentEval?.reason_detail || "",
  );

  useEffect(() => {
    setLocalReason(currentEval?.reason_detail || "");
  }, [currentEval?.reason_detail]);

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onUpdate(sol.id, { classification: e.target.value });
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
        <div className="text-[10px] text-white font-bold mt-0.5">
          Chi bộ: {sol.party_activity_place || "Chưa cập nhật"}
        </div>
      </td>
      <td className="px-6 py-4 align-middle">
        <select
          value={classification}
          onChange={handleSelectChange}
          className={`text-xs font-black p-3 rounded-xl border outline-none w-full cursor-pointer transition-all shadow-sm appearance-none ${
            classification === PartyClassification.XUAT_SAC
              ? "text-purple-400 bg-purple-500/10 border-purple-500/30"
              : classification === PartyClassification.TOT
                ? "text-green-400 bg-green-500/10 border-green-500/30"
                : classification === PartyClassification.HOAN_THANH
                  ? "text-blue-400 bg-blue-500/10 border-blue-500/30"
                  : "text-red-400 bg-red-500/10 border-red-500/30"
          }`}
        >
          {Object.values(PartyClassification).map((c) => (
            <option key={c} value={c} className="bg-gray-900 text-white">
              {c}
            </option>
          ))}
        </select>
      </td>
      <td className="px-6 py-4 align-middle">
        <input
          type="text"
          value={localReason}
          onChange={(e) => setLocalReason(e.target.value)}
          onBlur={handleBlur}
          className="w-full text-xs font-bold border border-white/20 bg-white/10 text-white rounded-xl p-3 outline-none focus:border-yellow-400 transition-all placeholder-gray-500"
          placeholder="Nhập lý do / nhận xét..."
        />
      </td>
    </tr>
  );
});

// --- ROW ĐÁNH GIÁ TỔ CHỨC ĐẢNG (TẬP THỂ) ---
const PartyOrgEvaluationRow = React.memo(
  ({ orgName, currentEval, onUpdate }: any) => {
    const classification =
      currentEval?.classification || PartyClassification.TOT;
    const [localReason, setLocalReason] = useState(
      currentEval?.reason_detail || "",
    );

    useEffect(() => {
      setLocalReason(currentEval?.reason_detail || "");
    }, [currentEval?.reason_detail]);

    const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
      onUpdate(`ORG_${orgName}`, { classification: e.target.value });
    };

    const handleBlur = () => {
      if (localReason !== (currentEval?.reason_detail || "")) {
        onUpdate(`ORG_${orgName}`, { reason_detail: localReason });
      }
    };

    return (
      <tr className="hover:bg-white/5 transition-colors border-b border-white/10 last:border-0 group bg-yellow-400/5">
        <td className="px-8 py-4 align-middle">
          <div className="font-black text-yellow-400 uppercase text-sm drop-shadow-sm flex items-center gap-2">
            <Star size={14} /> {orgName}
          </div>
          <div className="text-[10px] text-white font-bold mt-1 tracking-widest uppercase">
            Đánh giá Tổ chức cơ sở Đảng
          </div>
        </td>
        <td className="px-6 py-4 align-middle">
          <select
            value={classification}
            onChange={handleSelectChange}
            className={`text-xs font-black p-3 rounded-xl border outline-none w-full cursor-pointer transition-all shadow-sm appearance-none ${
              classification === PartyClassification.XUAT_SAC
                ? "text-purple-400 bg-purple-500/10 border-purple-500/30"
                : classification === PartyClassification.TOT
                  ? "text-green-400 bg-green-500/10 border-green-500/30"
                  : classification === PartyClassification.HOAN_THANH
                    ? "text-blue-400 bg-blue-500/10 border-blue-500/30"
                    : "text-red-400 bg-red-500/10 border-red-500/30"
            }`}
          >
            {Object.values(PartyClassification).map((c) => (
              <option key={c} value={c} className="bg-gray-900 text-white">
                {c}
              </option>
            ))}
          </select>
        </td>
        <td className="px-6 py-4 align-middle">
          <input
            type="text"
            value={localReason}
            onChange={(e) => setLocalReason(e.target.value)}
            onBlur={handleBlur}
            className="w-full text-xs font-bold border border-white/20 bg-white/10 text-white rounded-xl p-3 outline-none focus:border-yellow-400 transition-all placeholder-gray-500"
            placeholder="Nhập thành tích nổi bật / lý do..."
          />
        </td>
      </tr>
    );
  },
);

export const PartyEvaluationModule = ({
  soldiers,
  partyEvaluations,
  setPartyEvaluations,
  unitTree = [],
}: any) => {
  // STATE ĐỂ LƯU CHẾ ĐỘ ĐÁNH GIÁ
  const [evalMode, setEvalMode] = useState<"individual" | "organization">(
    "individual",
  );

  const [searchTerm, setSearchTerm] = useState("");
  const [filterUnit, setFilterUnit] = useState("ALL");
  const [filterCategory, setFilterCategory] = useState("ALL");

  const [periodType, setPeriodType] = useState<EvalPeriodType>("month");
  const [periodValue, setPeriodValue] = useState(new Date().getMonth() + 1);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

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

  // TỰ ĐỘNG GOM DANH SÁCH CHI BỘ DỰA VÀO TRƯỜNG "party_activity_place"
  const availablePartyCells = useMemo(() => {
    return Array.from(
      new Set(
        soldiers
          .filter((s: Soldier) => s.party_date && !s.isDemobilized)
          .map((s: Soldier) => s.party_activity_place)
          .filter(Boolean),
      ),
    );
  }, [soldiers]);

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

  // HASH MAP CHỐNG GIẬT LAG
  const currentPeriodEvalsMap = useMemo(() => {
    const map: Record<string, any> = {};
    partyEvaluations.forEach((e: any) => {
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
  }, [partyEvaluations, periodType, periodValue, selectedMonth, selectedYear]);

  const updateEval = useCallback(
    (uniqueId: string, updates: any) => {
      setPartyEvaluations((prev: any[]) => {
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
            classification: PartyClassification.TOT,
            reason_detail: "",
            ...updates,
          };
          return [...prev, newItem];
        }
      });
    },
    [periodType, periodValue, selectedMonth, selectedYear, setPartyEvaluations],
  );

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

    const prevEvals = partyEvaluations.filter((e: any) => {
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
        `Bạn có chắc chắn muốn sao chép toàn bộ kết quả đánh giá Đảng viên từ ${prevPeriodTitle} sang chu kỳ hiện tại không? (Chỉ ghi đè lên các bản ghi chưa đánh giá hoặc đang ở kết quả mặc định chưa ghi chú)`,
      )
    ) {
      return;
    }

    setPartyEvaluations((prev: any[]) => {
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
            curEval.classification === PartyClassification.TOT &&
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

    alert(
      `Sao chép dữ liệu đánh giá Đảng viên từ ${prevPeriodTitle} thành công!`,
    );
  };

  const soldiersList = useMemo(() => {
    return soldiers.filter((s: any) => {
      if (s.isDemobilized) return false;
      if (!s.party_date || s.party_date.trim() === "") return false;

      const matchUnit = isUnitMatch(s.unit, filterUnit);
      const matchCategory =
        filterCategory === "ALL" || s.che_do === filterCategory;
      const matchSearch = JSON.stringify(s)
        .toLowerCase()
        .includes(searchTerm.toLowerCase());
      return matchUnit && matchCategory && matchSearch;
    });
  }, [soldiers, searchTerm, filterUnit, filterCategory]);

  const orgsForEval = useMemo(() => {
    let orgs = availablePartyCells;
    if (searchTerm) {
      orgs = orgs.filter((o: any) =>
        String(o).toLowerCase().includes(searchTerm.toLowerCase()),
      );
    }
    return orgs;
  }, [availablePartyCells, searchTerm]);

  const handleExportExcel = () => {
    const timeTitle = getPeriodTitle();
    let exportData: any[] = [];

    if (evalMode === "individual") {
      exportData = soldiersList.map((s: any, index: number) => {
        const ev = currentPeriodEvalsMap[s.id];
        return {
          STT: index + 1,
          "Họ và tên": s.fullname_birth,
          "Đơn vị": s.unit,
          "Cấp bậc": s.rank,
          "Chức vụ Đảng": s.party_position || "",
          "Chi bộ": s.party_activity_place || "",
          "Thời gian": timeTitle,
          "Kết quả đánh giá": ev?.classification || "Hoàn thành tốt nhiệm vụ",
          "Lý do / Ghi chú": ev?.reason_detail || "",
        };
      });
    } else {
      exportData = orgsForEval.map((orgName: any, index: number) => {
        const ev = currentPeriodEvalsMap[`ORG_${orgName}`];
        return {
          STT: index + 1,
          "Tổ chức Đảng": orgName,
          "Thời gian": timeTitle,
          "Kết quả đánh giá": ev?.classification || "Hoàn thành tốt nhiệm vụ",
          "Thành tích nổi bật": ev?.reason_detail || "",
        };
      });
    }

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(
      wb,
      ws,
      evalMode === "individual" ? "DanhGiaDangVien" : "DanhGiaToChucDang",
    );
    XLSX.writeFile(
      wb,
      `DanhGia_${evalMode === "individual" ? "DangVien" : "ToChucDang"}_${timeTitle.replace(/ /g, "_")}.xlsx`,
    );
  };

  const handleExportWord = async () => {
    const timeTitle = getPeriodTitle();
    let tableRows: any[] = [];

    if (evalMode === "individual") {
      tableRows = [
        new TableRow({
          children: [
            "STT",
            "Họ và tên",
            "Đơn vị / Chi bộ",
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
                width: { size: 20, type: WidthType.PERCENTAGE },
                shading: { fill: "E0E0E0" },
                verticalAlign: "center",
              }),
          ),
        }),
      ];

      soldiersList.forEach((s: any, index: number) => {
        const ev = currentPeriodEvalsMap[s.id];
        tableRows.push(
          new TableRow({
            children: [
              index + 1,
              s.fullname_birth.toUpperCase(),
              `${s.unit || ""} - ${s.party_activity_place || ""}`,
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
    } else {
      tableRows = [
        new TableRow({
          children: [
            "STT",
            "Tổ chức cơ sở Đảng",
            "Kết quả đánh giá",
            "Thành tích nổi bật / Ghi chú",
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
                width: { size: 20, type: WidthType.PERCENTAGE },
                shading: { fill: "E0E0E0" },
                verticalAlign: "center",
              }),
          ),
        }),
      ];

      orgsForEval.forEach((orgName: any, index: number) => {
        const ev = currentPeriodEvalsMap[`ORG_${orgName}`];
        tableRows.push(
          new TableRow({
            children: [
              index + 1,
              String(orgName).toUpperCase(),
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
    }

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
              text: `BÁO CÁO ĐÁNH GIÁ CHẤT LƯỢNG ${evalMode === "individual" ? "ĐẢNG VIÊN" : "TỔ CHỨC ĐẢNG"}`,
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
    saveAs(
      blob,
      `BaoCao_${evalMode === "individual" ? "DangVien" : "ToChucDang"}_${timeTitle.replace(/ /g, "_")}.docx`,
    );
  };

  return (
    <div className="space-y-6 relative animate-in fade-in duration-500 font-sans">
      {/* CÔNG TẮC CHUYỂN ĐỔI: CÁ NHÂN / TẬP THỂ */}
      <div className="flex bg-white/10 p-1 rounded-xl border border-white/20 w-max shadow-[0_8px_32px_0_rgba(0,0,0,0.4)] z-20 relative">
        <button
          onClick={() => setEvalMode("individual")}
          className={`px-6 py-2.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${evalMode === "individual" ? "bg-yellow-400 text-black shadow-[0_0_10px_rgba(250,204,21,0.5)]" : "text-white hover:text-white"}`}
        >
          Đảng viên (Cá nhân)
        </button>
        <button
          onClick={() => setEvalMode("organization")}
          className={`px-6 py-2.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${evalMode === "organization" ? "bg-yellow-400 text-black shadow-[0_0_10px_rgba(250,204,21,0.5)]" : "text-white hover:text-white"}`}
        >
          Chi bộ / Đảng bộ (Tập thể)
        </button>
      </div>

      <div className="flex flex-col xl:flex-row justify-between gap-4 items-start xl:items-center bg-white/10 backdrop-blur-md p-4 rounded-[2rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)] relative z-20">
        <div className="flex flex-wrap gap-2 w-full xl:w-auto flex-1">
          <input
            type="text"
            placeholder={
              evalMode === "individual"
                ? "Tìm kiếm Đảng viên..."
                : "Tìm tên Chi bộ..."
            }
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-1 px-4 py-3 rounded-xl border border-white/20 bg-white/10 text-white text-xs font-bold outline-none placeholder-gray-500 focus-within:border-yellow-400/50 transition-colors min-w-[150px]"
          />

          {/* ẨN BỘ LỌC NẾU ĐANG ĐÁNH GIÁ TẬP THỂ */}
          {evalMode === "individual" && (
            <>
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
            </>
          )}
        </div>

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

      <div className="bg-white/10 backdrop-blur-md rounded-[2.5rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)] overflow-hidden relative z-0">
        <div className="overflow-x-auto min-h-[400px] custom-scrollbar">
          <table className="w-full text-left font-sans min-w-[800px]">
            <thead className="bg-white/5 text-[10px] font-black text-white uppercase border-b border-white/10 tracking-widest">
              <tr>
                <th className="px-8 py-6">
                  {evalMode === "individual"
                    ? "Đảng viên"
                    : "Tổ chức cơ sở Đảng"}
                </th>
                <th className="px-6 py-6 w-64">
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
                <th className="px-6 py-6">
                  {evalMode === "individual"
                    ? "Lý do / Ghi chú"
                    : "Thành tích nổi bật"}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10 font-bold text-white transition-colors">
              {evalMode === "individual" ? (
                <>
                  {soldiersList.map((sol: any) => (
                    <PartyEvaluationRow
                      key={sol.id}
                      sol={sol}
                      currentEval={currentPeriodEvalsMap[sol.id]}
                      onUpdate={updateEval}
                    />
                  ))}
                  {soldiersList.length === 0 && (
                    <tr>
                      <td
                        colSpan={3}
                        className="px-8 py-10 text-center text-white italic text-sm"
                      >
                        Không có dữ liệu Đảng viên.
                      </td>
                    </tr>
                  )}
                </>
              ) : (
                <>
                  {orgsForEval.map((orgName: any) => (
                    <PartyOrgEvaluationRow
                      key={orgName}
                      orgName={orgName}
                      currentEval={currentPeriodEvalsMap[`ORG_${orgName}`]}
                      onUpdate={updateEval}
                    />
                  ))}
                  {orgsForEval.length === 0 && (
                    <tr>
                      <td
                        colSpan={3}
                        className="px-8 py-10 text-center text-white italic text-sm"
                      >
                        Không có dữ liệu Chi bộ / Đảng bộ.
                      </td>
                    </tr>
                  )}
                </>
              )}
            </tbody>
          </table>
        </div>

        <div className="p-6 border-t border-white/10 bg-black/20 flex justify-between items-center">
          <p className="text-xs text-white font-bold uppercase tracking-wider">
            Số lượng hiển thị:{" "}
            <span className="text-yellow-400">
              {evalMode === "individual"
                ? soldiersList.length
                : orgsForEval.length}
            </span>{" "}
            {evalMode === "individual" ? "đồng chí" : "tổ chức"}
          </p>

          <div className="flex gap-2">
            <button
              onClick={handleCopyFromPreviousPeriod}
              className="bg-white/5 hover:bg-purple-500/10 border border-white/10 hover:border-purple-400/50 text-purple-400 px-4 py-3 rounded-xl font-black text-xs uppercase flex items-center gap-2 backdrop-blur-md transition-all active:scale-95 hover:shadow-[0_0_15px_rgba(168,85,247,0.2)]"
            >
              <Star size={16} />{" "}
              <span className="hidden sm:inline">Sao chép từ tháng trước</span>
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
