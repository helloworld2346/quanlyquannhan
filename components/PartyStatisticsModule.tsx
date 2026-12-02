import React, { useState, useEffect, useMemo } from "react";
import { Soldier, SoldierCategory } from "../types";
import {
  PieChart,
  Shield,
  Award,
  Users,
  Edit3,
  Building2,
  Network,
  Layers,
  TrendingUp,
  BarChart3,
} from "lucide-react";

import {
  PieChart as RePieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

interface PartyStatisticsModuleProps {
  soldiers: Soldier[];
}

// ===== Shared chart styles =====
const TOOLTIP_STYLE = {
  backgroundColor: "#18181b",
  border: "1px solid rgba(255,255,255,0.2)",
  borderRadius: 12,
  fontSize: 12,
};
const GRID = (
  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
);

// Card chỉ số tổ chức
const OrgStatCard = ({
  label,
  sub,
  value,
  icon,
  isEditing,
  onChange,
}: {
  label: string;
  sub: string;
  value: number;
  icon: React.ReactNode;
  isEditing: boolean;
  onChange: (v: number) => void;
}) => (
  <div className="bg-white/10 backdrop-blur-md p-6 rounded-3xl border border-white/20 shadow-lg">
    <div className="flex items-center justify-between mb-2">
      <p className="text-[10px] font-black text-white/70 uppercase tracking-widest">
        {label}
      </p>
      <span className="text-white/40">{icon}</span>
    </div>
    {isEditing ? (
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(Math.max(0, parseInt(e.target.value) || 0))}
        className="text-4xl font-black text-yellow-400 bg-white/10 border border-white/20 rounded-xl px-3 py-1 w-full outline-none focus:border-yellow-400"
      />
    ) : (
      <p className="text-4xl font-black text-yellow-400 drop-shadow-sm">
        {value}
      </p>
    )}
    <p className="text-[10px] text-white/50 font-bold mt-2">{sub}</p>
  </div>
);

// Card cơ cấu đảng viên
const MemberStatCard = ({
  label,
  value,
  ratio,
  icon,
  highlight = false,
}: {
  label: string;
  value: number;
  ratio?: string;
  icon?: React.ReactNode;
  highlight?: boolean;
}) => (
  <div
    className={`backdrop-blur-md p-6 rounded-3xl shadow-lg text-center flex flex-col justify-center items-center ${
      highlight
        ? "border border-red-500/30 bg-red-500/5"
        : "bg-white/10 border border-white/10"
    }`}
  >
    {icon}
    <p className="text-[10px] font-black text-white/70 uppercase tracking-widest mb-1">
      {label}
    </p>
    <p
      className={`font-black ${
        highlight ? "text-4xl text-white" : "text-3xl text-yellow-400"
      }`}
    >
      {value}
    </p>
    {ratio && (
      <p className="text-[9px] text-white/50 font-bold mt-1">Tỷ lệ: {ratio}</p>
    )}
  </div>
);

// Khung card bọc chart
const ChartCard = ({
  title,
  icon,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) => (
  <div className="bg-white/10 backdrop-blur-md p-6 rounded-[2rem] border border-white/20 shadow-lg">
    <h4 className="text-yellow-400 font-black uppercase tracking-widest text-sm mb-4 flex items-center gap-2">
      {icon} {title}
    </h4>
    <div className="h-72">{children}</div>
  </div>
);

export const PartyStatisticsModule = ({
  soldiers,
}: PartyStatisticsModuleProps) => {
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

  const partyMembers = useMemo(() => {
    return soldiers.filter(
      (s) => s.party_date && s.party_date.trim() !== "" && !s.isDemobilized,
    );
  }, [soldiers]);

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

    const list30Years: Soldier[] = [];
    const list35Years: Soldier[] = [];

    partyMembers.forEach((s) => {
      if (s.party_date) {
        const parts = s.party_date.split("/");
        const partyYear = parseInt(parts.pop() || "0");
        if (partyYear > 0) {
          const partyAge = currentYear - partyYear;
          if (partyAge === 30) list30Years.push(s);
          else if (partyAge === 35) list35Years.push(s);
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

  // Pie: cơ cấu đối tượng
  const pieData = useMemo(() => {
    const data = [
      { name: "Sỹ quan", value: stats.sq, color: "#facc15" },
      { name: "QNCN", value: stats.qncn, color: "#3b82f6" },
      { name: "HSQ-BS", value: stats.hsqcs, color: "#22c55e" },
      { name: "Khác", value: stats.other, color: "#a1a1aa" },
    ];
    return data.filter((d) => d.value > 0);
  }, [stats]);

  // Stacked bar: đảng viên theo đơn vị, chia theo đối tượng
  const unitStackData = useMemo(() => {
    const map: Record<string, any> = {};
    partyMembers.forEach((s) => {
      const unit = s.unit || "Chưa rõ";
      if (!map[unit])
        map[unit] = { unit, sq: 0, qncn: 0, hsqcs: 0, other: 0, total: 0 };
      if (s.che_do === SoldierCategory.SY_QUAN) map[unit].sq++;
      else if (s.che_do === SoldierCategory.QNCN) map[unit].qncn++;
      else if (s.che_do === SoldierCategory.HSQ_CS) map[unit].hsqcs++;
      else map[unit].other++;
      map[unit].total++;
    });
    const sorted = Object.values(map).sort(
      (a, b) => b.total - a.total || a.unit.localeCompare(b.unit),
    );
    const TOP = 8;
    if (sorted.length <= TOP) return sorted;
    const top = sorted.slice(0, TOP);
    const rest = sorted.slice(TOP).reduce(
      (acc, u) => ({
        unit: `${sorted.length - TOP} đơn vị khác`,
        sq: acc.sq + u.sq,
        qncn: acc.qncn + u.qncn,
        hsqcs: acc.hsqcs + u.hsqcs,
        other: acc.other + u.other,
        total: acc.total + u.total,
      }),
      { unit: "", sq: 0, qncn: 0, hsqcs: 0, other: 0, total: 0 },
    );
    return [...top, rest];
  }, [partyMembers]);

  // Bar: số đảng viên kết nạp theo năm
  const joinByYear = useMemo(() => {
    const map: Record<string, number> = {};
    partyMembers.forEach((s) => {
      const year = s.party_date?.split("/").pop();
      if (year && !isNaN(Number(year))) map[year] = (map[year] || 0) + 1;
    });
    return Object.entries(map)
      .map(([year, count]) => ({ year, count }))
      .sort((a, b) => Number(a.year) - Number(b.year));
  }, [partyMembers]);

  // Bar: phân bố tuổi đảng theo khoảng
  const ageDistribution = useMemo(() => {
    const buckets = [
      { range: "< 5 năm", min: 0, max: 4, count: 0 },
      { range: "5-10 năm", min: 5, max: 10, count: 0 },
      { range: "10-20 năm", min: 11, max: 20, count: 0 },
      { range: "20-30 năm", min: 21, max: 30, count: 0 },
      { range: "> 30 năm", min: 31, max: 999, count: 0 },
    ];
    partyMembers.forEach((s) => {
      const year = parseInt(s.party_date?.split("/").pop() || "0");
      if (year > 0) {
        const age = currentYear - year;
        const b = buckets.find((x) => age >= x.min && age <= x.max);
        if (b) b.count++;
      }
    });
    return buckets;
  }, [partyMembers, currentYear]);

  const pct = (n: number) =>
    stats.total ? ((n / stats.total) * 100).toFixed(1) : "0";

  const renderTenureItem = (s: Soldier) => (
    <div
      key={s.id}
      className="bg-white/5 border border-white/10 p-4 rounded-2xl flex justify-between items-center hover:bg-white/10 transition-colors"
    >
      <div>
        <p className="text-sm font-black text-white uppercase">
          {s.fullname_birth}
        </p>
        <p className="text-[10px] text-white/60 font-bold mt-0.5">
          Đơn vị: {s.unit} | Cấp bậc: {s.rank}
        </p>
      </div>
      <div className="text-right">
        <p className="text-xs text-yellow-400 font-black">
          Ngày vào Đảng: {s.party_date}
        </p>
        <p className="text-[9px] text-white/50 font-bold mt-0.5">
          Số thẻ: {s.party_card_number || "Chưa cấp"}
        </p>
      </div>
    </div>
  );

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
            <p className="text-xs font-bold text-white/70 uppercase tracking-widest mt-0.5">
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

      {/* 1. CHỈ SỐ TỔ CHỨC ĐẢNG */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <OrgStatCard
          label="Tổng số đảng bộ cơ sở"
          sub="Đảng bộ trực thuộc cấp trên"
          value={dbCoSo}
          icon={<Building2 size={18} />}
          isEditing={isEditingOrg}
          onChange={setDbCoSo}
        />
        <OrgStatCard
          label="Tổng số đảng bộ bộ phận"
          sub="Các bộ phận thành phần"
          value={dbBoPhan}
          icon={<Network size={18} />}
          isEditing={isEditingOrg}
          onChange={setDbBoPhan}
        />
        <OrgStatCard
          label="Tổng số chi bộ trực thuộc đảng bộ cơ sở"
          sub="Các chi bộ cơ sở trực thuộc"
          value={cbTrucThuoc}
          icon={<Layers size={18} />}
          isEditing={isEditingOrg}
          onChange={setCbTrucThuoc}
        />
      </div>

      {/* 2. CƠ CẤU ĐẢNG VIÊN — gộp thành 1 hàng KPI nhỏ gọn */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        <MemberStatCard
          label="Tổng số Đảng viên"
          value={stats.total}
          icon={<Shield className="text-red-400 mb-2" size={32} />}
          highlight
        />
        <MemberStatCard
          label="Đảng viên là Sỹ quan"
          value={stats.sq}
          ratio={`${pct(stats.sq)}%`}
        />
        <MemberStatCard
          label="Đảng viên là QNCN"
          value={stats.qncn}
          ratio={`${pct(stats.qncn)}%`}
        />
        <MemberStatCard
          label="ĐV là HSQ-BS"
          value={stats.hsqcs}
          ratio={`${pct(stats.hsqcs)}%`}
        />
      </div>

      {/* 3. BIỂU ĐỒ: Pie cơ cấu + Kết nạp theo năm */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <ChartCard
          title="Cơ cấu Đảng viên theo đối tượng"
          icon={<PieChart size={18} />}
        >
          <ResponsiveContainer width="100%" height="100%">
            <RePieChart>
              <Pie
                data={pieData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={100}
                innerRadius={55}
                paddingAngle={5}
                cornerRadius={8}
              >
                {pieData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} stroke="none" />
                ))}
              </Pie>
              <Tooltip
                contentStyle={TOOLTIP_STYLE}
                labelStyle={{ color: "#facc15" }}
                itemStyle={{ color: "#fff" }}
                cursor={{ fill: "rgba(255,255,255,0.08)" }}
              />
              <Legend
                formatter={(v) => (
                  <span style={{ color: "#fff", fontSize: 12 }}>{v}</span>
                )}
              />
            </RePieChart>
          </ResponsiveContainer>
        </ChartCard>

<<<<<<< HEAD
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
=======
        <ChartCard
          title="Số Đảng viên kết nạp theo năm"
          icon={<TrendingUp size={18} />}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={joinByYear} margin={{ left: -10, right: 10 }}>
              {GRID}
              <XAxis dataKey="year" tick={{ fill: "#fff", fontSize: 11 }} />
              <YAxis
                tick={{ fill: "#fff", fontSize: 11 }}
                allowDecimals={false}
              />
              <Tooltip
                contentStyle={TOOLTIP_STYLE}
                labelStyle={{ color: "#facc15" }}
                itemStyle={{ color: "#fff" }}
                cursor={{ fill: "rgba(255,255,255,0.08)" }}
              />
              <Bar
                dataKey="count"
                name="Số kết nạp"
                fill="#facc15"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* 4. BIỂU ĐỒ: Stacked bar đơn vị + Phân bố tuổi đảng */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <ChartCard
          title="Đảng viên theo đơn vị & đối tượng"
          icon={<Users size={18} />}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={unitStackData}
              layout="vertical"
              margin={{ left: 20, right: 20 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgba(255,255,255,0.1)"
                horizontal={false}
              />
              <XAxis
                type="number"
                tick={{ fill: "#fff", fontSize: 11 }}
                allowDecimals={false}
              />
              <YAxis
                type="category"
                dataKey="unit"
                width={110}
                tick={{ fill: "#fff", fontSize: 10 }}
              />
              <Tooltip
                contentStyle={TOOLTIP_STYLE}
                labelStyle={{ color: "#facc15" }}
                itemStyle={{ color: "#fff" }}
                cursor={{ fill: "rgba(255,255,255,0.08)" }}
              />
              <Legend
                formatter={(v) => (
                  <span style={{ color: "#fff", fontSize: 12 }}>{v}</span>
                )}
              />
              <Bar dataKey="sq" name="Sỹ quan" stackId="a" fill="#facc15" />
              <Bar dataKey="qncn" name="QNCN" stackId="a" fill="#3b82f6" />
              <Bar dataKey="hsqcs" name="HSQ-BS" stackId="a" fill="#22c55e" />
              <Bar
                dataKey="other"
                name="Khác"
                stackId="a"
                fill="#a1a1aa"
                radius={[0, 6, 6, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Phân bố tuổi Đảng" icon={<BarChart3 size={18} />}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={ageDistribution} margin={{ left: -10, right: 10 }}>
              {GRID}
              <XAxis dataKey="range" tick={{ fill: "#fff", fontSize: 11 }} />
              <YAxis
                tick={{ fill: "#fff", fontSize: 11 }}
                allowDecimals={false}
              />
              <Tooltip
                contentStyle={TOOLTIP_STYLE}
                labelStyle={{ color: "#facc15" }}
                itemStyle={{ color: "#fff" }}
                cursor={{ fill: "rgba(255,255,255,0.08)" }}
              />
              <Bar
                dataKey="count"
                name="Số đảng viên"
                fill="#ef4444"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* 5. ĐẾN HẠN HUY HIỆU TUỔI ĐẢNG */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white/10 backdrop-blur-md p-8 rounded-[2rem] border border-white/20 shadow-lg">
          <div className="flex justify-between items-center mb-6">
            <h4 className="text-yellow-400 font-black uppercase tracking-widest text-sm flex items-center gap-2">
              <Award size={18} /> ĐẾN HẠN 30 NĂM TUỔI ĐẢNG <br />(
              {stats.list30.length} đồng chí)
            </h4>
            <span className="text-[10px] text-white/70 font-black uppercase tracking-wider bg-white/5 border border-white/10 px-3 py-1.5 rounded-xl">
              Tính đến 31/12/{currentYear}
            </span>
          </div>
          <div className="overflow-y-auto max-h-[250px] custom-scrollbar space-y-3">
            {stats.list30.length > 0 ? (
              stats.list30.map(renderTenureItem)
            ) : (
              <div className="text-center text-white/50 italic py-10">
                Không có Đảng viên nào đến hạn 30 năm tuổi Đảng trong năm nay.
              </div>
            )}
>>>>>>> 9a798ecd33dc7e604d81169735197aa4553162cd
          </div>
        </div>

        <div className="bg-white/10 backdrop-blur-md p-8 rounded-[2rem] border border-white/20 shadow-lg">
          <div className="flex justify-between items-center mb-6">
            <h4 className="text-yellow-400 font-black uppercase tracking-widest text-sm flex items-center gap-2">
              <Award size={18} /> ĐẾN HẠN 35 NĂM TUỔI ĐẢNG <br />(
              {stats.list35.length} đồng chí)
            </h4>
            <span className="text-[10px] text-white/70 font-black uppercase tracking-wider bg-white/5 border border-white/10 px-3 py-1.5 rounded-xl">
              Tính đến 31/12/{currentYear}
            </span>
          </div>
          <div className="overflow-y-auto max-h-[250px] custom-scrollbar space-y-3">
            {stats.list35.length > 0 ? (
              stats.list35.map(renderTenureItem)
            ) : (
              <div className="text-center text-white/50 italic py-10">
                Không có Đảng viên nào đến hạn 35 năm tuổi Đảng trong năm nay.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
