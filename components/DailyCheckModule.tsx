import React, { useState, useMemo } from "react";
import { Soldier, SoldierCategory } from "../types";
import {
  Calendar,
  Save,
  UserCheck,
  UserX,
  Activity,
  AlertCircle,
  FileSpreadsheet,
  Search,
} from "lucide-react";
import * as XLSX from "xlsx";
import { flattenUnitNames } from "../unitHelper";

export const DailyCheckModule = ({
  soldiers,
  dailyData,
  setDailyData,
  unitTree = [],
}: any) => {
  const today = new Date();
  const [selectedDate, setSelectedDate] = useState({
    day: today.getDate(),
    month: today.getMonth() + 1,
    year: today.getFullYear(),
  });
  const [filterUnit, setFilterUnit] = useState("ALL");
  const [filterCategory, setFilterCategory] = useState("ALL");
  const [searchTerm, setSearchTerm] = useState("");

  const dateKey = `${selectedDate.day}-${selectedDate.month}-${selectedDate.year}`;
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
  const yearOptions = useMemo(
    () => Array.from({ length: 11 }, (_, i) => 2026 + i),
    [],
  );

  const getRecord = (soldierId: string) =>
    dailyData[dateKey]?.[soldierId] || {
      attendance: "CO_MAT",
      health: "TOT",
      note: "",
    };
  const updateRecord = (soldierId: string, field: string, value: any) => {
    setDailyData((prev: any) => {
      const currentDayData = prev[dateKey] || {};
      const currentRecord = currentDayData[soldierId] || {
        attendance: "CO_MAT",
        health: "TOT",
        note: "",
      };
      return {
        ...prev,
        [dateKey]: {
          ...currentDayData,
          [soldierId]: { ...currentRecord, [field]: value },
        },
      };
    });
  };

  const filteredSoldiers = useMemo(() => {
    return soldiers.filter((s: any) => {
      const matchUnit = filterUnit === "ALL" || s.unit === filterUnit;
      const matchCategory =
        filterCategory === "ALL" || s.che_do === filterCategory;
      const matchSearch = s.fullname_birth
        .toLowerCase()
        .includes(searchTerm.toLowerCase());
      return matchUnit && matchCategory && matchSearch;
    });
  }, [soldiers, filterUnit, filterCategory, searchTerm]);

  const stats = useMemo(() => {
    let present = 0,
      absent = 0,
      healthGood = 0,
      healthBad = 0;
    filteredSoldiers.forEach((s: any) => {
      const rec = getRecord(s.id);
      if (rec.attendance === "CO_MAT") present++;
      else absent++;
      if (rec.health === "TOT") healthGood++;
      else healthBad++;
    });
    return {
      present,
      absent,
      healthGood,
      healthBad,
      total: filteredSoldiers.length,
    };
  }, [filteredSoldiers, dailyData, dateKey]);

  const handleExportExcel = () => {
    /* Giữ nguyên logic */
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-10 font-sans">
      {/* 1. THANH CÔNG CỤ */}
      <div className="bg-white/10 backdrop-blur-md p-6 rounded-[2rem] shadow-[0_8px_32px_0_rgba(0,0,0,0.4)] border border-white/20 flex flex-col xl:flex-row justify-between items-center gap-6 relative z-20">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-yellow-400/20 border border-yellow-400/50 rounded-xl text-yellow-400 shadow-[0_0_15px_rgba(250,204,21,0.3)]">
            <Calendar size={24} />
          </div>
          <div>
            <h2 className="text-lg font-black text-yellow-400 uppercase drop-shadow-md">
              BÁO CÁO QUÂN SỐ
            </h2>
            <div className="flex gap-2 mt-1">
              <select
                value={selectedDate.day}
                onChange={(e) =>
                  setSelectedDate({
                    ...selectedDate,
                    day: Number(e.target.value),
                  })
                }
                className="bg-white/10 border border-white/10 px-2 py-1 rounded-lg text-xs font-bold text-white outline-none cursor-pointer appearance-none"
              >
                {Array.from({ length: 31 }, (_, i) => (
                  <option key={i + 1} value={i + 1}>
                    Ngày {i + 1}
                  </option>
                ))}
              </select>
              <select
                value={selectedDate.month}
                onChange={(e) =>
                  setSelectedDate({
                    ...selectedDate,
                    month: Number(e.target.value),
                  })
                }
                className="bg-white/10 border border-white/10 px-2 py-1 rounded-lg text-xs font-bold text-white outline-none cursor-pointer appearance-none"
              >
                {Array.from({ length: 12 }, (_, i) => (
                  <option key={i + 1} value={i + 1}>
                    Tháng {i + 1}
                  </option>
                ))}
              </select>
              <select
                value={selectedDate.year}
                onChange={(e) =>
                  setSelectedDate({
                    ...selectedDate,
                    year: Number(e.target.value),
                  })
                }
                className="bg-white/10 border border-white/10 px-2 py-1 rounded-lg text-xs font-bold text-white outline-none cursor-pointer appearance-none"
              >
                {yearOptions.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 justify-center">
          <div className="bg-blue-500/20 px-6 py-3 rounded-2xl border border-blue-500/30 flex flex-col items-center min-w-[100px] shadow-inner">
            <span className="text-[10px] font-black uppercase text-blue-300">
              Quân số
            </span>
            <span className="text-2xl font-black text-white">
              {stats.total}
            </span>
          </div>
          <div className="bg-green-500/20 px-6 py-3 rounded-2xl border border-green-500/30 flex flex-col items-center min-w-[100px] shadow-inner">
            <span className="text-[10px] font-black uppercase text-green-300">
              Có mặt
            </span>
            <span className="text-2xl font-black text-green-400">
              {stats.present}
            </span>
          </div>
          <div className="bg-red-500/20 px-6 py-3 rounded-2xl border border-red-500/30 flex flex-col items-center min-w-[100px] shadow-inner">
            <span className="text-[10px] font-black uppercase text-red-300">
              Vắng mặt
            </span>
            <span className="text-2xl font-black text-red-400">
              {stats.absent}
            </span>
          </div>
          <div className="w-px bg-white/20 mx-2 h-12 hidden md:block"></div>
          <div className="bg-amber-500/20 px-6 py-3 rounded-2xl border border-amber-500/30 flex flex-col items-center min-w-[100px] shadow-inner">
            <span className="text-[10px] font-black uppercase text-amber-300">
              Sức khỏe yếu
            </span>
            <span className="text-2xl font-black text-amber-400">
              {stats.healthBad}
            </span>
          </div>
        </div>

        <div className="flex gap-2 shrink-0">
          <button
            onClick={handleExportExcel}
            className="px-6 py-3 bg-green-600/80 hover:bg-green-500 border border-green-400/50 text-white font-black uppercase text-xs rounded-xl transition-all shadow-[0_0_15px_rgba(34,197,94,0.3)] flex items-center gap-2 backdrop-blur-md active:scale-95"
          >
            <FileSpreadsheet size={18} /> Xuất Báo Cáo
          </button>
        </div>
      </div>

      {/* 2. BỘ LỌC */}
      <div className="flex gap-4">
        <input
          type="text"
          placeholder="Tìm tên..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="flex-1 px-4 py-3 rounded-xl border border-white/20 bg-white/10 text-white outline-none font-bold text-sm focus:border-yellow-400/50 transition-colors shadow-inner "
        />
        <select
          value={filterUnit}
          onChange={(e) => setFilterUnit(e.target.value)}
          className="px-4 py-3 rounded-xl border border-white/20 bg-black/60 text-yellow-400 outline-none font-bold text-sm cursor-pointer appearance-none shadow-inner"
        >
          <option value="ALL">Tất cả đơn vị</option>
          {availableUnits.map((u: any) => (
            <option key={u} value={u}>
              {u}
            </option>
          ))}
        </select>
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="px-4 py-3 rounded-xl border border-white/20 bg-black/60 text-yellow-400 outline-none font-bold text-sm cursor-pointer appearance-none shadow-inner"
        >
          <option value="ALL">Tất cả đối tượng</option>
          {Object.values(SoldierCategory).map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {/* 3. DANH SÁCH */}
      <div className="bg-white/10 backdrop-blur-md rounded-[2.5rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)] overflow-hidden min-h-[400px]">
        <table className="w-full text-left">
          <thead className="bg-white/5 border-b border-white/10">
            <tr>
              <th className="px-6 py-4 text-xs font-black text-white uppercase tracking-widest">
                Quân nhân
              </th>
              <th className="px-6 py-4 text-xs font-black text-white uppercase tracking-widest text-center w-40">
                Điểm danh
              </th>
              <th className="px-6 py-4 text-xs font-black text-white uppercase tracking-widest text-center w-40">
                Sức khỏe
              </th>
              <th className="px-6 py-4 text-xs font-black text-white uppercase tracking-widest">
                Ghi chú (Lý do vắng/ốm)
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {filteredSoldiers.map((s: any) => {
              const rec = getRecord(s.id);
              return (
                <tr key={s.id} className="hover:bg-white/5 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-black text-white uppercase drop-shadow-sm">
                      {s.fullname_birth}
                    </div>
                    <div className="text-[10px] text-yellow-500/80 font-bold uppercase mt-0.5">
                      {s.unit} - {s.rank}
                    </div>
                  </td>

                  <td className="px-6 py-4 text-center">
                    <button
                      onClick={() =>
                        updateRecord(
                          s.id,
                          "attendance",
                          rec.attendance === "CO_MAT" ? "VANG_MAT" : "CO_MAT",
                        )
                      }
                      className={`px-4 py-2 rounded-lg font-bold text-xs uppercase transition-all w-full flex items-center justify-center gap-2 border ${rec.attendance === "CO_MAT" ? "bg-green-500/10 text-green-400 border-green-500/30" : "bg-red-500/20 text-red-400 border-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.3)]"}`}
                    >
                      {rec.attendance === "CO_MAT" ? (
                        <>
                          <UserCheck size={14} /> Có mặt
                        </>
                      ) : (
                        <>
                          <UserX size={14} /> Vắng
                        </>
                      )}
                    </button>
                  </td>

                  <td className="px-6 py-4 text-center">
                    <button
                      onClick={() =>
                        updateRecord(
                          s.id,
                          "health",
                          rec.health === "TOT" ? "KHONG_TOT" : "TOT",
                        )
                      }
                      className={`px-4 py-2 rounded-lg font-bold text-xs uppercase transition-all w-full flex items-center justify-center gap-2 border ${rec.health === "TOT" ? "bg-blue-500/10 text-blue-400 border-blue-500/30" : "bg-amber-500/20 text-amber-400 border-amber-500/50 shadow-[0_0_15px_rgba(245,158,11,0.3)] animate-pulse"}`}
                    >
                      {rec.health === "TOT" ? (
                        <>
                          <Activity size={14} /> Tốt
                        </>
                      ) : (
                        <>
                          <AlertCircle size={14} /> Yếu
                        </>
                      )}
                    </button>
                  </td>

                  <td className="px-6 py-4">
                    {rec.attendance === "VANG_MAT" ||
                    rec.health === "KHONG_TOT" ? (
                      <input
                        type="text"
                        value={rec.note}
                        onChange={(e) =>
                          updateRecord(s.id, "note", e.target.value)
                        }
                        placeholder={
                          rec.attendance === "VANG_MAT"
                            ? "Lý do vắng mặt..."
                            : "Lý do sức khỏe..."
                        }
                        className="w-full bg-white/10 border border-white/20 text-white rounded-lg px-4 py-2 text-sm outline-none focus:border-yellow-400 transition-colors shadow-inner placeholder-gray-500"
                        autoFocus
                      />
                    ) : (
                      <span className="text-xs text-white italic">
                        Không có ghi chú
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
