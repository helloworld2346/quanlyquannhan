import React, { useState, useEffect, useMemo } from "react";
import { Soldier, SoldierCategory } from "../types";
import {
  PieChart,
  Shield,
  Award,
  Users,
  Edit3,
  ClipboardList,
} from "lucide-react";

interface PartyStatisticsModuleProps {
  soldiers: Soldier[];
}

export const PartyStatisticsModule = ({
  soldiers,
}: PartyStatisticsModuleProps) => {
  // Lấy các chỉ số tổ chức đảng từ localStorage
  const [dbCoSo, setDbCoSo] = useState(() =>
    parseInt(localStorage.getItem("party_db_co_so") || "1"),
  );
  const [dbBoPhan, setDbBoPhan] = useState(() =>
    parseInt(localStorage.getItem("party_db_bo_phan") || "2"),
  );
  const [cbTrucThuoc, setCbTrucThuoc] = useState(() =>
    parseInt(localStorage.getItem("party_cb_truc_thuoc") || "5"),
  );

  const [isEditingOrg, setIsEditingOrg] = useState(false);

  useEffect(() => {
    localStorage.setItem("party_db_co_so", dbCoSo.toString());
  }, [dbCoSo]);

  useEffect(() => {
    localStorage.setItem("party_db_bo_phan", dbBoPhan.toString());
  }, [dbBoPhan]);

  useEffect(() => {
    localStorage.setItem("party_cb_truc_thuoc", cbTrucThuoc.toString());
  }, [cbTrucThuoc]);

  const currentYear = new Date().getFullYear();

  // Danh sách Đảng viên
  const partyMembers = useMemo(() => {
    return soldiers.filter(
      (s) => s.party_date && s.party_date.trim() !== "" && !s.isDemobilized,
    );
  }, [soldiers]);

  // Thống kê số lượng
  const stats = useMemo(() => {
    let total = partyMembers.length;
    let sq = 0;
    let qncn = 0;
    let hsqcs = 0;
    let other = 0;

    partyMembers.forEach((s) => {
      if (s.che_do === SoldierCategory.SY_QUAN) sq++;
      else if (s.che_do === SoldierCategory.QNCN) qncn++;
      else if (s.che_do === SoldierCategory.HSQ_CS) hsqcs++;
      else other++;
    });

    // Đến hạn 30 năm, 35 năm tuổi đảng (tính đến 31/12 năm hiện tại)
    const list30Years: Soldier[] = [];
    const list35Years: Soldier[] = [];

    partyMembers.forEach((s) => {
      if (s.party_date) {
        const parts = s.party_date.split("/");
        const partyYear = parseInt(parts.pop() || "0");
        if (partyYear > 0) {
          const partyAge = currentYear - partyYear;
          if (partyAge === 30) {
            list30Years.push(s);
          } else if (partyAge === 35) {
            list35Years.push(s);
          }
        }
      }
    });

    return {
      total,
      sq,
      qncn,
      hsqcs,
      other,
      list30: list30Years,
      list35: list35Years,
    };
  }, [partyMembers, currentYear]);

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-10 font-sans">
      {/* HEADER BANNER */}
      <div className="flex flex-col md:flex-row justify-between items-center bg-white/10 backdrop-blur-md p-6 rounded-[2rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)] relative z-20">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-red-500/20 border border-red-500/50 rounded-xl text-red-400 shadow-[0_0_15px_rgba(239,68,68,0.3)]">
            <PieChart size={24} />
          </div>
          <div>
            <h2 className="text-xl font-black text-yellow-400 uppercase drop-shadow-md">
              THỐNG KÊ ĐẢNG VIÊN & TỔ CHỨC ĐẢNG
            </h2>
            <p className="text-xs font-bold text-gray-300 uppercase tracking-widest mt-0.5">
              Báo cáo dữ liệu số lượng & tuổi Đảng
            </p>
          </div>
        </div>
        <button
          onClick={() => setIsEditingOrg(!isEditingOrg)}
          className="mt-4 md:mt-0 px-4 py-2 bg-yellow-400/20 hover:bg-yellow-400/30 text-yellow-400 border border-yellow-400/30 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-2 transition-all active:scale-95 shadow-md"
        >
          <Edit3 size={14} />{" "}
          {isEditingOrg ? "Hoàn tất chỉnh sửa" : "Sửa chỉ số tổ chức"}
        </button>
      </div>

      {/* 1. KHỐI CHỈ SỐ TỔ CHỨC ĐẢNG (CƠ SỞ, BỘ PHẬN, CHI BỘ) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white/10 backdrop-blur-md p-6 rounded-3xl border border-white/20 shadow-lg relative overflow-hidden">
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">
            Tổng số đảng bộ cơ sở
          </p>
          {isEditingOrg ? (
            <input
              type="number"
              value={dbCoSo}
              onChange={(e) =>
                setDbCoSo(Math.max(0, parseInt(e.target.value) || 0))
              }
              className="text-4xl font-black text-yellow-400 bg-white/10 border border-white/20 rounded-xl px-3 py-1 w-full outline-none focus:border-yellow-400"
            />
          ) : (
            <p className="text-4xl font-black text-yellow-400 drop-shadow-sm">
              {dbCoSo}
            </p>
          )}
          <p className="text-[10px] text-gray-500 font-bold mt-2">
            Đảng bộ trực thuộc cấp trên
          </p>
        </div>

        <div className="bg-white/10 backdrop-blur-md p-6 rounded-3xl border border-white/20 shadow-lg relative overflow-hidden">
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">
            Tổng số đảng bộ bộ phận
          </p>
          {isEditingOrg ? (
            <input
              type="number"
              value={dbBoPhan}
              onChange={(e) =>
                setDbBoPhan(Math.max(0, parseInt(e.target.value) || 0))
              }
              className="text-4xl font-black text-yellow-400 bg-white/10 border border-white/20 rounded-xl px-3 py-1 w-full outline-none focus:border-yellow-400"
            />
          ) : (
            <p className="text-4xl font-black text-yellow-400 drop-shadow-sm">
              {dbBoPhan}
            </p>
          )}
          <p className="text-[10px] text-gray-500 font-bold mt-2">
            Các bộ phận thành phần
          </p>
        </div>

        <div className="bg-white/10 backdrop-blur-md p-6 rounded-3xl border border-white/20 shadow-lg relative overflow-hidden">
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">
            Tổng số chi bộ trực thuộc đảng bộ cơ sở
          </p>
          {isEditingOrg ? (
            <input
              type="number"
              value={cbTrucThuoc}
              onChange={(e) =>
                setCbTrucThuoc(Math.max(0, parseInt(e.target.value) || 0))
              }
              className="text-4xl font-black text-yellow-400 bg-white/10 border border-white/20 rounded-xl px-3 py-1 w-full outline-none focus:border-yellow-400"
            />
          ) : (
            <p className="text-4xl font-black text-yellow-400 drop-shadow-sm">
              {cbTrucThuoc}
            </p>
          )}
          <p className="text-[10px] text-gray-500 font-bold mt-2">
            Các chi bộ cơ sở trực thuộc
          </p>
        </div>
      </div>

      {/* 2. CƠ CẤU ĐẢNG VIÊN THEO ĐỐI TƯỢNG */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="backdrop-blur-md p-6 rounded-3xl border border-red-500/30 bg-red-500/5 shadow-lg text-center flex flex-col justify-center items-center">
          <Shield className="text-red-400 mb-2" size={32} />
          <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest mb-1">
            Tổng số Đảng viên
          </p>
          <p className="text-4xl font-black text-white">{stats.total}</p>
          <p className="text-[9px] text-gray-500 font-bold mt-1">
            Đảng viên đang sinh hoạt
          </p>
        </div>

        <div className="bg-white/10 backdrop-blur-md p-6 rounded-3xl border border-white/10 shadow-lg text-center flex flex-col justify-center items-center">
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">
            Đảng viên là Sỹ quan
          </p>
          <p className="text-3xl font-black text-yellow-400">{stats.sq}</p>
          <p className="text-[9px] text-gray-500 font-bold mt-1">
            Tỷ lệ:{" "}
            {stats.total ? ((stats.sq / stats.total) * 100).toFixed(1) : 0}%
          </p>
        </div>

        <div className="bg-white/10 backdrop-blur-md p-6 rounded-3xl border border-white/10 shadow-lg text-center flex flex-col justify-center items-center">
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">
            Đảng viên là QNCN
          </p>
          <p className="text-3xl font-black text-yellow-400">{stats.qncn}</p>
          <p className="text-[9px] text-gray-500 font-bold mt-1">
            Tỷ lệ:{" "}
            {stats.total ? ((stats.qncn / stats.total) * 100).toFixed(1) : 0}%
          </p>
        </div>

        <div className="bg-white/10 backdrop-blur-md p-6 rounded-3xl border border-white/10 shadow-lg text-center flex flex-col justify-center items-center">
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">
            ĐV là HSQ-BS
          </p>
          <p className="text-3xl font-black text-yellow-400">{stats.hsqcs}</p>
          <p className="text-[9px] text-gray-500 font-bold mt-1">
            Tỷ lệ:{" "}
            {stats.total ? ((stats.hsqcs / stats.total) * 100).toFixed(1) : 0}%
          </p>
        </div>
      </div>

      {/* 3. THỐNG KÊ ĐẾN HẠN HUY HIỆU TUỔI ĐẢNG (30 NĂM / 35 NĂM) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* ĐẾN HẠN 30 NĂM TUỔI ĐẢNG */}
        <div className="bg-white/10 backdrop-blur-md p-8 rounded-[2rem] border border-white/20 shadow-lg flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-6">
              <h4 className="text-yellow-400 font-black uppercase tracking-widest text-sm flex items-center gap-2">
                <Award size={18} /> ĐẾN HẠN 30 NĂM TUỔI ĐẢNG (
                {stats.list30.length} đồng chí)
              </h4>
              <span className="text-[10px] text-gray-500 font-black uppercase tracking-wider bg-white/5 border border-white/10 px-3 py-1.5 rounded-xl">
                Tính đến 31/12/{currentYear}
              </span>
            </div>

            <div className="overflow-y-auto max-h-[250px] custom-scrollbar space-y-3">
              {stats.list30.length > 0 ? (
                stats.list30.map((s) => (
                  <div
                    key={s.id}
                    className="bg-white/5 border border-white/10 p-4 rounded-2xl flex justify-between items-center hover:bg-white/10 transition-colors"
                  >
                    <div>
                      <p className="text-sm font-black text-white uppercase">
                        {s.fullname_birth}
                      </p>
                      <p className="text-[10px] text-gray-400 font-bold mt-0.5">
                        Đơn vị: {s.unit} | Cấp bậc: {s.rank}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-yellow-400 font-black">
                        Ngày vào Đảng: {s.party_date}
                      </p>
                      <p className="text-[9px] text-gray-500 font-bold mt-0.5">
                        Số thẻ: {s.party_card_number || "Chưa cấp"}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center text-[15D8B3] italic py-10">
                  Không có Đảng viên nào đến hạn 30 năm tuổi Đảng trong năm nay.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ĐẾN HẠN 35 NĂM TUỔI ĐẢNG */}
        <div className="bg-white/10 backdrop-blur-md p-8 rounded-[2rem] border border-white/20 shadow-lg flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-6">
              <h4 className="text-yellow-400 font-black uppercase tracking-widest text-sm flex items-center gap-2">
                <Award size={18} /> ĐẾN HẠN 35 NĂM TUỔI ĐẢNG (
                {stats.list35.length} đồng chí)
              </h4>
              <span className="text-[10px] text-gray-500 font-black uppercase tracking-wider bg-white/5 border border-white/10 px-3 py-1.5 rounded-xl">
                Tính đến 31/12/{currentYear}
              </span>
            </div>

            <div className="overflow-y-auto max-h-[250px] custom-scrollbar space-y-3">
              {stats.list35.length > 0 ? (
                stats.list35.map((s) => (
                  <div
                    key={s.id}
                    className="bg-white/5 border border-white/10 p-4 rounded-2xl flex justify-between items-center hover:bg-white/10 transition-colors"
                  >
                    <div>
                      <p className="text-sm font-black text-white uppercase">
                        {s.fullname_birth}
                      </p>
                      <p className="text-[10px] text-gray-400 font-bold mt-0.5">
                        Đơn vị: {s.unit} | Cấp bậc: {s.rank}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-yellow-400 font-black">
                        Ngày vào Đảng: {s.party_date}
                      </p>
                      <p className="text-[9px] text-gray-500 font-bold mt-0.5">
                        Số thẻ: {s.party_card_number || "Chưa cấp"}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center text-gray-500 italic py-10">
                  Không có Đảng viên nào đến hạn 35 năm tuổi Đảng trong năm nay.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
