import React, { useState, useMemo } from "react";
import {
  Soldier,
  SoldierCategory,
  EvalPeriodType,
  HsqcsClassification,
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
  Star,
  Eye,
  X,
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
import { SoldierDetailModal } from "./SoldierDetailModal";
import {
  isUnitMatch,
  buildUnitFilterOptions,
  flattenUnitNames,
} from "../unitHelper";

// --- ROW ĐÁNH GIÁ CÁ NHÂN ---
const HsqcsEvaluationRow = ({ sol, currentEval, onUpdate }: any) => {
  const classification = currentEval?.classification || HsqcsClassification.TOT;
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
          {sol.che_do} - {sol.rank || "Chưa rõ"} - {sol.unit || "---"}
        </div>
        <div className="text-[10px] text-white font-bold mt-0.5">
          Sinh hoạt: {sol.youth_union_place || "Chưa cập nhật Chi đoàn"}
        </div>
      </td>
      <td className="px-6 py-4 align-middle">
        <select
          value={classification}
          onChange={handleSelectChange}
          className={`text-xs font-black p-3 rounded-xl border outline-none w-full cursor-pointer transition-all shadow-sm appearance-none ${classification === HsqcsClassification.XUAT_SAC ? "text-purple-400 bg-purple-500/10 border-purple-500/30" : classification === HsqcsClassification.TOT ? "text-green-400 bg-green-500/10 border-green-500/30" : classification === HsqcsClassification.HOAN_THANH ? "text-blue-400 bg-blue-500/10 border-blue-500/30" : "text-red-400 bg-red-500/10 border-red-500/30"}`}
        >
          {Object.values(HsqcsClassification).map((c) => (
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

// --- ROW ĐÁNH GIÁ TỔ CHỨC ĐOÀN (MỚI) ---
const OrgEvaluationRow = ({ orgName, currentEval, onUpdate }: any) => {
  const classification = currentEval?.classification || HsqcsClassification.TOT;
  const reasonDetail = currentEval?.reason_detail || "";

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onUpdate(`ORG_${orgName}`, { classification: e.target.value }); // Dùng tiền tố ORG_ để phân biệt ID tập thể
  };

  return (
    <tr className="hover:bg-white/5 transition-colors border-b border-white/10 last:border-0 group bg-yellow-400/5">
      <td className="px-8 py-4 align-middle">
        <div className="font-black text-yellow-400 uppercase text-sm drop-shadow-sm flex items-center gap-2">
          <Star size={14} /> {orgName}
        </div>
        <div className="text-[10px] text-white font-bold mt-1 tracking-widest uppercase">
          Đánh giá Tổ chức cơ sở Đoàn
        </div>
      </td>
      <td className="px-6 py-4 align-middle">
        <select
          value={classification}
          onChange={handleSelectChange}
          className={`text-xs font-black p-3 rounded-xl border outline-none w-full cursor-pointer transition-all shadow-sm appearance-none ${classification === HsqcsClassification.XUAT_SAC ? "text-purple-400 bg-purple-500/10 border-purple-500/30" : classification === HsqcsClassification.TOT ? "text-green-400 bg-green-500/10 border-green-500/30" : classification === HsqcsClassification.HOAN_THANH ? "text-blue-400 bg-blue-500/10 border-blue-500/30" : "text-red-400 bg-red-500/10 border-red-500/30"}`}
        >
          {Object.values(HsqcsClassification).map((c) => (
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
          onChange={(e) =>
            onUpdate(`ORG_${orgName}`, { reason_detail: e.target.value })
          }
          className="w-full text-xs font-bold border border-white/20 bg-white/10 text-white rounded-xl p-3 outline-none focus:border-yellow-400 transition-all placeholder-gray-500"
          placeholder="Nhập thành tích nổi bật của Chi đoàn..."
        />
      </td>
    </tr>
  );
};

export const HsqcsModule = ({
  soldiers,
  hsqcsEvaluations,
  setHsqcsEvaluations,
  unitTree = [],
}: any) => {
  const [activeTab, setActiveTab] = useState<"stats" | "eval">("stats");

  // STATE MỚI: THEO DÕI CHẾ ĐỘ ĐÁNH GIÁ (CÁ NHÂN / TẬP THỂ)
  const [evalMode, setEvalMode] = useState<"individual" | "organization">(
    "individual",
  );

  const [searchTerm, setSearchTerm] = useState("");
  const [filterUnit, setFilterUnit] = useState("ALL");
  const [filterYouthUnion, setFilterYouthUnion] = useState("ALL");
  const [filterCategory, setFilterCategory] = useState("ALL");

  const [periodType, setPeriodType] = useState<EvalPeriodType>("month");
  const [periodValue, setPeriodValue] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [detailSoldier, setDetailSoldier] = useState<Soldier | null>(null);

  const unionList = useMemo(() => {
    return soldiers.filter((s: Soldier) => {
      if (s.isDemobilized) return false;
      const isActiveUnionMember =
        s.youth_union_date &&
        s.youth_union_date.trim() !== "" &&
        s.youth_union_place &&
        s.youth_union_place.trim() !== "";
      if (s.che_do === SoldierCategory.HSQ_CS) return true;
      if (
        (s.che_do === SoldierCategory.SY_QUAN ||
          s.che_do === SoldierCategory.QNCN) &&
        isActiveUnionMember
      )
        return true;
      return false;
    });
  }, [soldiers]);

  const availableUnits = useMemo(
    () =>
      Array.from(
        new Set([
          ...flattenUnitNames(unitTree),
          ...unionList.map((s: Soldier) => s.unit).filter(Boolean),
        ]),
      ),
    [unionList, unitTree],
  );
  const unitFilterOptions = useMemo(
    () => buildUnitFilterOptions(availableUnits),
    [availableUnits],
  );

  // DANH SÁCH CHI ĐOÀN DÙNG CHO CẢ LỌC VÀ ĐÁNH GIÁ TẬP THỂ
  const availableYouthUnionCells = useMemo<string[]>(
    () =>
      Array.from(
        new Set<string>(
          unionList
            .map((s: Soldier) => s.youth_union_place)
            .filter((c: any): c is string => Boolean(c)),
        ),
      ),
    [unionList],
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
    let doanVien = 0,
      chuaVaoDoan = 0;
    let sqDoan = 0,
      qncnDoan = 0,
      hsqcsDoan = 0;
    let chuyenDen = 0,
      chuyenDi = 0;
    let khenThuong = 0,
      kyLuat = 0;

    const ranks: Record<string, number> = {
      "Binh nhì": 0,
      "Binh nhất": 0,
      "Hạ sĩ": 0,
      "Trung sĩ": 0,
      "Thượng sĩ": 0,
    };

    unionList.forEach((s: any) => {
      if (!isUnitMatch(s.unit, filterUnit)) return;
      if (
        filterYouthUnion !== "ALL" &&
        s.youth_union_place !== filterYouthUnion
      )
        return;
      if (filterCategory !== "ALL" && s.che_do !== filterCategory) return;

      const isActiveUnionMember =
        s.youth_union_date &&
        s.youth_union_date.trim() !== "" &&
        s.youth_union_place &&
        s.youth_union_place.trim() !== "";

      if (isActiveUnionMember) {
        doanVien++;
        if (s.che_do === SoldierCategory.SY_QUAN) sqDoan++;
        if (s.che_do === SoldierCategory.QNCN) qncnDoan++;
        if (s.che_do === SoldierCategory.HSQ_CS) hsqcsDoan++;
      } else {
        chuaVaoDoan++;
      }

      if (s.che_do === SoldierCategory.HSQ_CS) {
        const rankStr = (s.rank || "").trim();
        if (ranks[rankStr] !== undefined) ranks[rankStr]++;
      }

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

    const totalFiltered = unionList.filter(
      (s: any) =>
        isUnitMatch(s.unit, filterUnit) &&
        (filterYouthUnion === "ALL" ||
          s.youth_union_place === filterYouthUnion) &&
        (filterCategory === "ALL" || s.che_do === filterCategory),
    ).length;

    return {
      total: totalFiltered,
      doanVien,
      chuaVaoDoan,
      sqDoan,
      qncnDoan,
      hsqcsDoan,
      ranks,
      chuyenDen,
      chuyenDi,
      khenThuong,
      kyLuat,
    };
  }, [unionList, filterUnit, filterYouthUnion, filterCategory]);

  const listToDisplay = useMemo(() => {
    if (!selectedCategory) return [];
    return unionList.filter((s: any) => {
      if (!isUnitMatch(s.unit, filterUnit)) return false;
      if (
        filterYouthUnion !== "ALL" &&
        s.youth_union_place !== filterYouthUnion
      )
        return false;
      if (filterCategory !== "ALL" && s.che_do !== filterCategory) return false;

      const isActiveUnionMember =
        s.youth_union_date &&
        s.youth_union_date.trim() !== "" &&
        s.youth_union_place &&
        s.youth_union_place.trim() !== "";
      const rankStr = (s.rank || "").trim();
      const hasReward =
        (s.reward && s.reward.trim() !== "") ||
        (s.party_reward_discipline &&
          s.party_reward_discipline.toLowerCase().includes("khen"));
      const hasDiscipline =
        (s.discipline && s.discipline.trim() !== "") ||
        (s.party_reward_discipline &&
          s.party_reward_discipline.toLowerCase().includes("kỷ luật"));

      switch (selectedCategory) {
        case "Tổng quân số quản lý":
          return true;
        case "Đoàn viên (Đầy đủ hồ sơ)":
          return isActiveUnionMember;
        case "Chưa vào Đoàn / Thiếu hồ sơ":
          return !isActiveUnionMember;
        case "Đoàn viên - Sĩ quan":
          return isActiveUnionMember && s.che_do === SoldierCategory.SY_QUAN;
        case "Đoàn viên - QNCN":
          return isActiveUnionMember && s.che_do === SoldierCategory.QNCN;
        case "Đoàn viên - HSQ-CS":
          return isActiveUnionMember && s.che_do === SoldierCategory.HSQ_CS;
        case "Chuyển đến":
          return s.party_transfer_status === "Chuyển đến";
        case "Chuyển đi":
          return s.party_transfer_status === "Chuyển đi";
        case "Được khen thưởng":
          return hasReward;
        case "Bị kỷ luật":
          return hasDiscipline;
        default:
          return (
            rankStr === selectedCategory && s.che_do === SoldierCategory.HSQ_CS
          );
      }
    });
  }, [
    selectedCategory,
    unionList,
    filterUnit,
    filterYouthUnion,
    filterCategory,
  ]);

  const listForEval = useMemo(() => {
    return unionList.filter((s: any) => {
      const matchUnit = isUnitMatch(s.unit, filterUnit);
      const matchUnion =
        filterYouthUnion === "ALL" || s.youth_union_place === filterYouthUnion;
      const matchCategory =
        filterCategory === "ALL" || s.che_do === filterCategory;
      const matchSearch = JSON.stringify(s)
        .toLowerCase()
        .includes(searchTerm.toLowerCase());
      return matchUnit && matchUnion && matchCategory && matchSearch;
    });
  }, [unionList, searchTerm, filterUnit, filterYouthUnion, filterCategory]);

  // LẤY DANH SÁCH CHI ĐOÀN ĐỂ ĐÁNH GIÁ THEO LỌC
  const orgsForEval = useMemo(() => {
    let orgs = availableYouthUnionCells;
    if (filterYouthUnion !== "ALL") orgs = [filterYouthUnion];
    if (searchTerm)
      orgs = orgs.filter((o: string) =>
        o.toLowerCase().includes(searchTerm.toLowerCase()),
      );
    return orgs;
  }, [availableYouthUnionCells, filterYouthUnion, searchTerm]);

  const getEvaluation = (uniqueId: string) => {
    return hsqcsEvaluations.find(
      (e: any) =>
        String(e.service_id) === String(uniqueId) &&
        e.period_type === periodType &&
        Number(e.period_value) === Number(periodValue) &&
        Number(e.year) === Number(selectedYear),
    );
  };

  const updateEval = (uniqueId: string, updates: any) => {
    setHsqcsEvaluations((prev: any[]) => {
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
            classification: HsqcsClassification.TOT,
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

    const prevEvals = hsqcsEvaluations.filter(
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
        `Bạn có chắc chắn muốn sao chép toàn bộ kết quả đánh giá HSQ-CS từ ${prevPeriodTitle} sang chu kỳ hiện tại không? (Chỉ ghi đè lên các bản ghi chưa đánh giá hoặc đang ở kết quả mặc định chưa ghi chú)`,
      )
    ) {
      return;
    }

    setHsqcsEvaluations((prev: any[]) => {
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
            curEval.classification === HsqcsClassification.TOT &&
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

    alert(`Sao chép dữ liệu đánh giá HSQ-CS từ ${prevPeriodTitle} thành công!`);
  };

  const handleExportExcel = () => {
    const timeTitle = getPeriodTitle();
    let exportData: any[] = [];

    if (evalMode === "individual") {
      exportData = listForEval.map((s: any, index: number) => {
        const ev = getEvaluation(s.id);
        return {
          STT: index + 1,
          "Họ và tên": s.fullname_birth,
          "Đối tượng": s.che_do,
          "Đơn vị": s.unit,
          "Chi đoàn": s.youth_union_place || "",
          "Cấp bậc": s.rank,
          "Thời gian": timeTitle,
          "Kết quả đánh giá": ev?.classification || "Hoàn thành tốt nhiệm vụ",
          "Lý do / Ghi chú": ev?.reason_detail || "",
        };
      });
    } else {
      exportData = orgsForEval.map((orgName: any, index: number) => {
        const ev = getEvaluation(`ORG_${orgName}`);
        return {
          STT: index + 1,
          "Tổ chức Đoàn": orgName,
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
      evalMode === "individual" ? "DanhGiaCaNhan" : "DanhGiaTapThe",
    );
    XLSX.writeFile(
      wb,
      `DanhGia_${evalMode === "individual" ? "CaNhan" : "ToChucDoan"}_${timeTitle.replace(/ /g, "_")}.xlsx`,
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
            "Đối tượng",
            "Chi đoàn",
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
      listForEval.forEach((s: any, index: number) => {
        const ev = getEvaluation(s.id);
        tableRows.push(
          new TableRow({
            children: [
              index + 1,
              s.fullname_birth.toUpperCase(),
              s.che_do,
              s.youth_union_place || "",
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
            "Tổ chức cơ sở Đoàn",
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
                shading: { fill: "E0E0E0" },
                verticalAlign: "center",
              }),
          ),
        }),
      ];
      orgsForEval.forEach((orgName: any, index: number) => {
        const ev = getEvaluation(`ORG_${orgName}`);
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
              text: `BÁO CÁO ĐÁNH GIÁ ${evalMode === "individual" ? "ĐOÀN VIÊN (HSQ-CS)" : "TỔ CHỨC ĐOÀN"}`,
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
      `BaoCao_${evalMode === "individual" ? "CaNhan" : "ToChucDoan"}_${timeTitle.replace(/ /g, "_")}.docx`,
    );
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
          {/* ẨN BỘ LỌC ĐƠN VỊ VÀ ĐỐI TƯỢNG NẾU ĐANG Ở MÀN HÌNH ĐÁNH GIÁ TẬP THỂ */}
          {(activeTab === "stats" || evalMode === "individual") && (
            <>
              <select
                value={filterUnit}
                onChange={(e) => {
                  setFilterUnit(e.target.value);
                  setSelectedCategory(null);
                }}
                className="px-4 py-3 rounded-xl border border-white/20 bg-black/60 text-yellow-400 text-[10px] font-bold outline-none cursor-pointer appearance-none truncate max-w-[150px] shadow-inner uppercase tracking-wider"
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
                onChange={(e) => {
                  setFilterCategory(e.target.value);
                  setSelectedCategory(null);
                }}
                className="px-4 py-3 rounded-xl border border-white/20 bg-black/60 text-yellow-400 text-[10px] font-bold outline-none cursor-pointer appearance-none truncate max-w-[120px] shadow-inner uppercase tracking-wider"
              >
                <option value="ALL">Đối tượng: Tất cả</option>
                <option value={SoldierCategory.SY_QUAN}>Sĩ quan</option>
                <option value={SoldierCategory.QNCN}>QNCN</option>
                <option value={SoldierCategory.HSQ_CS}>HSQ-CS</option>
              </select>
            </>
          )}

          <select
            value={filterYouthUnion}
            onChange={(e) => {
              setFilterYouthUnion(e.target.value);
              setSelectedCategory(null);
            }}
            className="px-4 py-3 rounded-xl border border-white/20 bg-black/60 text-yellow-400 text-[10px] font-bold outline-none cursor-pointer appearance-none truncate max-w-[120px] shadow-inner uppercase tracking-wider"
          >
            <option value="ALL">Chi đoàn: Tất cả</option>
            {availableYouthUnionCells.map((c: any) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          {activeTab === "eval" && (
            <div className="flex-1 flex items-center bg-white/10 border border-white/20 rounded-xl px-4 py-3 shadow-inner focus-within:border-yellow-400/50 transition-colors min-w-[120px]">
              <input
                type="text"
                placeholder={
                  evalMode === "individual" ? "Tìm tên..." : "Tìm Chi đoàn..."
                }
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
        <div className="space-y-6">
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <div className="bg-white/10 backdrop-blur-md p-8 rounded-[2.5rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)]">
              <h4 className="text-yellow-400 font-black uppercase tracking-widest text-sm mb-6 flex items-center gap-2">
                <Star size={18} /> CHẤT LƯỢNG TỔ CHỨC ĐOÀN
              </h4>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <StatBox
                    label="Tổng quân số quản lý"
                    value={stats.total}
                    highlight
                    active={selectedCategory === "Tổng quân số quản lý"}
                    onClick={() =>
                      setSelectedCategory(
                        selectedCategory === "Tổng quân số quản lý"
                          ? null
                          : "Tổng quân số quản lý",
                      )
                    }
                  />
                  <StatBox
                    label="Chưa vào Đoàn / Thiếu hồ sơ"
                    value={stats.chuaVaoDoan}
                    active={selectedCategory === "Chưa vào Đoàn / Thiếu hồ sơ"}
                    onClick={() =>
                      setSelectedCategory(
                        selectedCategory === "Chưa vào Đoàn / Thiếu hồ sơ"
                          ? null
                          : "Chưa vào Đoàn / Thiếu hồ sơ",
                      )
                    }
                  />
                </div>
                <div className="grid grid-cols-4 gap-4 mt-4 pt-4 border-t border-white/10">
                  <StatBox
                    label="Đoàn viên (Đầy đủ hồ sơ)"
                    value={stats.doanVien}
                    highlight
                    active={selectedCategory === "Đoàn viên (Đầy đủ hồ sơ)"}
                    onClick={() =>
                      setSelectedCategory(
                        selectedCategory === "Đoàn viên (Đầy đủ hồ sơ)"
                          ? null
                          : "Đoàn viên (Đầy đủ hồ sơ)",
                      )
                    }
                  />
                  <StatBox
                    label="Đoàn viên - Sĩ quan"
                    value={stats.sqDoan}
                    small
                    active={selectedCategory === "Đoàn viên - Sĩ quan"}
                    onClick={() =>
                      setSelectedCategory(
                        selectedCategory === "Đoàn viên - Sĩ quan"
                          ? null
                          : "Đoàn viên - Sĩ quan",
                      )
                    }
                  />
                  <StatBox
                    label="Đoàn viên - QNCN"
                    value={stats.qncnDoan}
                    small
                    active={selectedCategory === "Đoàn viên - QNCN"}
                    onClick={() =>
                      setSelectedCategory(
                        selectedCategory === "Đoàn viên - QNCN"
                          ? null
                          : "Đoàn viên - QNCN",
                      )
                    }
                  />
                  <StatBox
                    label="Đoàn viên - HSQ-CS"
                    value={stats.hsqcsDoan}
                    small
                    active={selectedCategory === "Đoàn viên - HSQ-CS"}
                    onClick={() =>
                      setSelectedCategory(
                        selectedCategory === "Đoàn viên - HSQ-CS"
                          ? null
                          : "Đoàn viên - HSQ-CS",
                      )
                    }
                  />
                </div>
              </div>
            </div>

            <div className="bg-white/10 backdrop-blur-md p-8 rounded-[2.5rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)]">
              <h4 className="text-yellow-400 font-black uppercase tracking-widest text-sm mb-6 flex items-center gap-2">
                <Activity size={18} /> THÔNG TIN QUẢN LÝ & BIẾN ĐỘNG
              </h4>
              <div className="grid grid-cols-2 gap-4 h-[calc(100%-3rem)]">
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
          </div>

          <div className="bg-white/10 backdrop-blur-md p-8 rounded-[2.5rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)]">
            <h4 className="text-yellow-400 font-black uppercase tracking-widest text-sm mb-6">
              THỐNG KÊ CẤP BẬC QUÂN HÀM (CHỈ TÍNH HSQ-CS)
            </h4>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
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

          {selectedCategory && (
            <div className="fixed inset-0 z-[150] flex items-center justify-center bg-white/10 backdrop-blur-sm p-4 transition-all pl-80">
              <div className="bg-black/30 backdrop-blur-2xl border border-white/20 w-full max-w-5xl max-h-[80vh] rounded-[2.5rem] shadow-[0_15px_50px_0_rgba(0,0,0,0.7)] flex flex-col overflow-hidden animate-in zoom-in-95">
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
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {listToDisplay.length > 0 ? (
                      listToDisplay.map((s: any) => (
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
                              <p className="text-[9px] text-yellow-500 font-black uppercase mt-1 tracking-wider truncate">
                                {s.che_do} - {s.rank}
                              </p>
                              <p className="text-[10px] text-white font-bold uppercase truncate">
                                {s.unit}{" "}
                                {s.youth_union_place
                                  ? `(${s.youth_union_place})`
                                  : ""}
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
        <div className="space-y-4">
          {/* CÔNG TẮC CHUYỂN ĐỔI: CÁ NHÂN / TẬP THỂ */}
          <div className="flex bg-white/10 p-1 rounded-xl border border-white/20 w-max shadow-[0_8px_32px_0_rgba(0,0,0,0.4)] z-20 relative">
            <button
              onClick={() => setEvalMode("individual")}
              className={`px-6 py-2.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${evalMode === "individual" ? "bg-yellow-400 text-black shadow-[0_0_10px_rgba(250,204,21,0.5)]" : "text-white hover:text-white"}`}
            >
              Đoàn viên (Cá nhân)
            </button>
            <button
              onClick={() => setEvalMode("organization")}
              className={`px-6 py-2.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${evalMode === "organization" ? "bg-yellow-400 text-black shadow-[0_0_10px_rgba(250,204,21,0.5)]" : "text-white hover:text-white"}`}
            >
              Tổ chức Đoàn (Tập thể)
            </button>
          </div>

          <div className="bg-white/10 backdrop-blur-md rounded-[2.5rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)] overflow-hidden relative z-0">
            <div className="overflow-x-auto min-h-[400px] custom-scrollbar">
              <table className="w-full text-left font-sans min-w-[800px]">
                <thead className="bg-white/5 text-[10px] font-black text-white uppercase border-b border-white/10 tracking-widest">
                  <tr>
                    <th className="px-8 py-6">
                      {evalMode === "individual"
                        ? "Đoàn viên / Thanh niên"
                        : "Tổ chức cơ sở Đoàn"}
                    </th>
                    <th className="px-6 py-6 w-64">
                      Kết quả xếp loại (
                      {periodType === "half_year"
                        ? "6 Tháng"
                        : periodType === "quarter"
                          ? "Quý"
                          : periodType === "month"
                            ? "Tháng"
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
                    // RENDER CÁ NHÂN
                    <>
                      {listForEval.map((sol: any) => (
                        <HsqcsEvaluationRow
                          key={sol.id}
                          sol={sol}
                          currentEval={getEvaluation(sol.id)}
                          onUpdate={updateEval}
                        />
                      ))}
                      {listForEval.length === 0 && (
                        <tr>
                          <td
                            colSpan={3}
                            className="px-8 py-10 text-center text-white italic text-sm"
                          >
                            Không có dữ liệu Cá nhân phù hợp với bộ lọc.
                          </td>
                        </tr>
                      )}
                    </>
                  ) : (
                    // RENDER TỔ CHỨC ĐOÀN
                    <>
                      {orgsForEval.map((orgName: any) => (
                        <OrgEvaluationRow
                          key={orgName}
                          orgName={orgName}
                          currentEval={getEvaluation(`ORG_${orgName}`)}
                          onUpdate={updateEval}
                        />
                      ))}
                      {orgsForEval.length === 0 && (
                        <tr>
                          <td
                            colSpan={3}
                            className="px-8 py-10 text-center text-white italic text-sm"
                          >
                            Không có dữ liệu Tổ chức Đoàn phù hợp với bộ lọc.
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
                    ? listForEval.length
                    : orgsForEval.length}
                </span>{" "}
                {evalMode === "individual" ? "người" : "tổ chức"}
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
        </div>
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

const StatBox = ({ label, value, highlight, active, onClick, small }: any) => (
  <button
    onClick={onClick}
    className={`w-full p-4 rounded-2xl border text-left transition-all duration-300 ${
      active
        ? "bg-yellow-400/20 border-yellow-400/50 shadow-[0_0_15px_rgba(250,204,21,0.3)] scale-[1.02] ring-2 ring-yellow-400/50"
        : highlight
          ? "bg-yellow-400/10 border-yellow-400/30 hover:bg-yellow-400/20"
          : "bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/30"
    } flex flex-col justify-center cursor-pointer relative overflow-hidden h-full`}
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
