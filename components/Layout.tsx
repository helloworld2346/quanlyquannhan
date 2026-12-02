import React, { useState, useEffect } from "react";
import {
  LayoutDashboard,
  Users,
  ClipboardCheck,
  Sun,
  Moon,
  PieChart,
  LogOut,
  Activity,
  Star,
  BookOpen,
  Shield,
  Award,
  UserCog,
  Wrench,
  Flag,
  FileText,
  Medal,
  ShieldAlert,
  Briefcase,
  Database,
  Wifi,
  Server, BuildingIcon,
} from "lucide-react";
import { DataBackupModal } from "./DataBackupModal";
import { NetworkSettingsModal } from "./NetworkSettingsModal";

export const Layout = ({
  children,
  currentTab,
  onChangeTab,
  user,
  onLogout,
}: any) => {
  const [isDark, setIsDark] = useState(
    () => localStorage.getItem("theme") === "dark",
  );
  const [showBackupModal, setShowBackupModal] = useState(false);
  const [showNetworkModal, setShowNetworkModal] = useState(false);
  const [networkInfo, setNetworkInfo] = useState<{
    mode: "HOST" | "CLIENT";
    port?: number;
  }>({ mode: "HOST" });

  useEffect(() => {
    if (window.electronAPI) {
      window.electronAPI
        .getNetworkConfig()
        .then((cfg) => {
          if (cfg) {
            setNetworkInfo({
              mode: cfg.mode || "HOST",
              port: cfg.hostPort || 8080,
            });
          }
        })
        .catch(console.error);

      if (window.electronAPI.onNetworkConfigChanged) {
        return window.electronAPI.onNetworkConfigChanged((cfg) => {
          setNetworkInfo({
            mode: cfg.mode || "HOST",
            port: cfg.hostPort || 8080,
          });
        });
      }
    }
  }, []);

  // --- MỚI: STATE LƯU TÊN ĐƠN VỊ (ĐỌC TỪ LOCALSTORAGE CHO APP OFFLINE) ---
  const [unitLevel1, setUnitLevel1] = useState(() => {
    const saved = localStorage.getItem("app_unit_level_1");
    if (!saved || saved === "BQP") return "BỘ QUỐC PHÒNG";
    return saved;
  });
  const [unitLevel2, setUnitLevel2] = useState(() => {
    const saved = localStorage.getItem("app_unit_level_2");
    if (!saved || saved === "SƯ ĐOÀN 5") return "";
    return saved;
  });

  // TỰ ĐỘNG LƯU LẠI MỖI KHI CÓ CHỈNH SỬA
  useEffect(() => {
    localStorage.setItem("app_unit_level_1", unitLevel1);
  }, [unitLevel1]);

  useEffect(() => {
    localStorage.setItem("app_unit_level_2", unitLevel2);
  }, [unitLevel2]);

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [isDark]);

  const navItems = [
    { id: "soldiers", label: "1. HỒ SƠ QUÂN NHÂN", icon: <Users size={20} /> },
    {
      id: "rewards_statistics",
      label: "2. THỐNG KÊ KHEN THƯỞNG",
      icon: <Medal size={20} />,
    },
    {
      id: "disciplines_statistics",
      label: "3. THỐNG KÊ CHẤP HÀNH KỶ LUẬT",
      icon: <ShieldAlert size={20} />,
    },
    {
      id: "party_members_list",
      label: "4. DANH SÁCH ĐẢNG VIÊN",
      icon: <Shield size={20} />,
    },
    {
      id: "party_members_statistics",
      label: "5. THỐNG KÊ ĐẢNG VIÊN",
      icon: <PieChart size={20} />,
    },
    {
      id: "officers_list",
      label: "6. DANH SÁCH SĨ QUAN",
      icon: <Users size={20} />,
    },
    {
      id: "officer_evaluation",
      label: "7. THỐNG KÊ VÀ ĐÁNH GIÁ CÁN BỘ",
      icon: <Award size={20} />,
    },
    {
      id: "qncn_list",
      label: "8. DANH SÁCH QUÂN NHÂN CHUYÊN NGHIỆP",
      icon: <Wrench size={20} />,
    },
    {
      id: "qncn_evaluation",
      label: "9. THỐNG KÊ VÀ ĐÁNH GIÁ QNCN",
      icon: <Wrench size={20} />,
    },
    {
      id: "hsqcs_list",
      label: "10. DANH SÁCH HSQ-BS",
      icon: <Flag size={20} />,
    },
    {
      id: "work_process_statistics",
      label: "11. THỐNG KÊ QUÁ TRÌNH CÔNG TÁC",
      icon: <Briefcase size={20} />,
    },
    {
      id: "study_evaluation",
      label: "12. KẾT QUẢ HỌC TẬP",
      icon: <BookOpen size={20} />,
    },
    {
      id: "daily_check",
      label: "13. BÁO CÁO QUÂN SỐ",
      icon: <Activity size={20} />,
    },
    {
      id: "statistics",
      label: "14. THỐNG KÊ ĐƠN VỊ",
      icon: <PieChart size={20} />,
    },
    {
      id: "evaluation",
      label: "15. ĐÁNH GIÁ TƯ TƯỞNG",
      icon: <ClipboardCheck size={20} />,
    },
    {
      id: "user_management",
      label: "16. QUẢN LÝ TÀI KHOẢN",
      icon: <UserCog size={20} />,
    },
    {
      id: "unit_management",
      label: "17. QUẢN LÝ ĐƠN VỊ",
      icon: <BuildingIcon size={20} />,
    },
  ];

  // Lọc sidebar theo phân quyền chi tiết của từng tài khoản
  const filteredNavItems = navItems.filter((item) => {
    // Chỉ admin mới được thấy Quản lý Tài khoản
    if (item.id === "user_management") {
      return user?.role === "admin";
    }
    // Tài khoản Admin xem được toàn bộ
    if (user?.role === "admin") {
      return true;
    }

    // Kiểm tra phân quyền truy cập Xem của tài khoản
    const perms = user?.tabPermissions || {};
    if (perms[item.id] === undefined) {
      // Trường hợp chưa cấu hình quyền (tài khoản cũ / đăng ký mới), mặc định cho phép xem các tab cơ bản
      const hiddenByDefault = ["daily_check", "user_management"];
      return !hiddenByDefault.includes(item.id);
    }
    return perms[item.id]?.view !== false;
  });

  return (
    <div
      className="flex h-screen w-screen overflow-hidden bg-cover bg-center bg-no-repeat transition-colors duration-300 font-sans relative"
      style={{ backgroundImage: "url('bg-blue.png')" }}
    >
      <div className="absolute inset-0 bg-black/30 z-0 pointer-events-none transition-colors duration-300"></div>

      {/* SIDEBAR */}
      <div className="w-72 bg-blue/40 backdrop-blur-md border-r border-white/20 text-white flex flex-col shrink-0 relative z-[50]">
        <div className="p-6 border-b border-white/10 flex flex-col gap-3 bg-white/5">
          <div className="flex items-center gap-3">
            <div className="w-20 h-20 p-1 shrink-0 overflow-hidden flex justify-center items-center">
              <img
                src="./logo.ico"
                alt="Logo Top"
                className="w-20 h-20 object-contain "
              />
            </div>

            {/* --- MỚI: HAI Ô INPUT TÀNG HÌNH CHO PHÉP SỬA TRỰC TIẾP --- */}
            <div className="flex flex-col flex-1 min-w-0">
              <input
                type="text"
                value={unitLevel1}
                onChange={(e) => setUnitLevel1(e.target.value)}
                className="text-sm font-black uppercase leading-tight tracking-tight text-yellow-400 drop-shadow-md bg-transparent border-none outline-none focus:bg-white/10 focus:ring-1 focus:ring-yellow-400/50 rounded px-1 -ml-1 w-full transition-colors truncate placeholder-yellow-400/50"
                placeholder="NHẬP TÊN CẤP TRÊN..."
                title="Click để sửa tên đơn vị cấp trên"
              />
              <input
                type="text"
                value={unitLevel2}
                onChange={(e) => setUnitLevel2(e.target.value)}
                className="text-sm font-black uppercase leading-tight tracking-tight text-white drop-shadow-md bg-transparent border-none outline-none focus:bg-white/10 focus:ring-1 focus:ring-white/50 rounded px-1 -ml-1 w-full transition-colors truncate placeholder-gray-400 mt-0.5"
                placeholder="NHẬP TÊN ĐƠN VỊ..."
                title="Click để sửa tên đơn vị của bạn"
              />
            </div>
          </div>
          <p className="text-[10px] font-black text-yellow-400 uppercase tracking-tight leading-snug mt-1 text-center">
            QUẢN LÝ QUÂN NHÂN VÀ
            <br />
            TỔNG HỢP CHẤT LƯỢNG CHÍNH TRỊ
          </p>
        </div>

        <nav className="flex-1 mt-6 px-4 space-y-2 overflow-y-auto custom-scrollbar">
          {filteredNavItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onChangeTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-4 rounded-xl font-bold uppercase text-[10px] tracking-widest transition-all duration-300 border ${
                currentTab === item.id
                  ? "bg-yellow-400/20 border-yellow-400/50 text-yellow-400 shadow-[0_0_15px_rgba(250,204,21,0.3)] backdrop-blur-md"
                  : "border-transparent text-white hover:bg-white/10 hover:border-white/20 hover:text-white"
              }`}
            >
              {item.icon} <span className="truncate">{item.label}</span>
            </button>
          ))}
        </nav>

        {/* NÚT ĐĂNG XUẤT */}
        <div className="p-6 border-t border-white/10 bg-black/20 flex flex-col gap-4 mt-auto">
          <button
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-red-500/50 bg-red-500/10 hover:bg-red-500/30 text-red-400 hover:text-red-300 transition-all text-xs font-bold uppercase tracking-wider shadow-lg backdrop-blur-sm"
          >
            <LogOut size={16} /> Đăng xuất
          </button>
        </div>
      </div>

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative z-10 bg-transparent transition-colors duration-300">
        {/* HEADER */}
        <header className="h-16 bg-black/20 backdrop-blur-md border-b border-white/20 flex items-center justify-between px-6 md:px-8 shadow-md z-20 sticky top-0 shrink-0">
          <div className="flex items-center gap-3 min-w-0 flex-1 mr-4">
            <img
              src="./logo.ico"
              alt="Logo Header"
              className="w-7 h-7 object-contain drop-shadow-md shrink-0"
            />
            <span className="text-sm font-black text-yellow-400 uppercase tracking-tight drop-shadow-md truncate">
              QUẢN LÝ QUÂN NHÂN VÀ TỔNG HỢP CHẤT LƯỢNG CHÍNH TRỊ
            </span>
          </div>

          <div className="flex items-center gap-4 flex-shrink-0">
            {/* NÚT CẤU HÌNH MẠNG LAN (DUAL-MODE HOST / CLIENT) */}
            <button
              type="button"
              onClick={() => setShowNetworkModal(true)}
              className={`px-3 py-2 border rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm active:scale-95 ${
                networkInfo.mode === "HOST"
                  ? "bg-red-500/20 hover:bg-red-500/30 border-red-400/40 text-red-300"
                  : "bg-sky-500/20 hover:bg-sky-500/30 border-sky-400/40 text-sky-300"
              }`}
              title="Cấu hình chế độ Máy chủ (HOST) hoặc Máy trạm (CLIENT) trong mạng LAN"
            >
              {networkInfo.mode === "HOST" ? (
                <>
                  <Server size={15} className="text-red-400" />
                  <span className="hidden sm:inline">HOST</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse"></span>
                </>
              ) : (
                <>
                  <Wifi size={15} className="text-sky-400" />
                  <span className="hidden sm:inline">CLIENT</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-sky-400"></span>
                </>
              )}
            </button>

            {user?.role === "admin" && (
              <button
                type="button"
                onClick={() => setShowBackupModal(true)}
                className="px-3 py-2 bg-yellow-400/20 hover:bg-yellow-400/30 border border-yellow-400/40 text-yellow-300 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm active:scale-95"
                title="Sao lưu, phục hồi & liên kết dữ liệu ra máy tính"
              >
                <Database size={15} />
                <span className="hidden md:inline">Sao lưu dữ liệu</span>
              </button>
            )}
            <div className="text-right hidden sm:block">
              <p className="text-xs font-black text-yellow-400 uppercase leading-none drop-shadow-md">
                {user?.fullName || user?.username}
              </p>
              <p className="text-[10px] text-white font-bold uppercase mt-1 tracking-wider">
                {user?.role === "admin"
                  ? "Quản trị viên"
                  : user?.unit || "Cấp cơ sở"}
              </p>
            </div>
            <div className="w-10 h-10 bg-yellow-400/20 backdrop-blur-md rounded-full flex items-center justify-center border border-yellow-400/50 text-yellow-400 font-black shadow-[0_0_10px_rgba(250,204,21,0.3)]">
              {(user?.fullName || user?.username || "U")
                .charAt(0)
                .toUpperCase()}
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto overflow-x-hidden p-4 md:p-6 lg:p-8 custom-scrollbar relative min-w-0">
          {children}
        </main>
      </div>

      {showBackupModal && (
        <DataBackupModal onClose={() => setShowBackupModal(false)} />
      )}

      {showNetworkModal && (
        <NetworkSettingsModal
          isOpen={showNetworkModal}
          onClose={() => setShowNetworkModal(false)}
          onConfigChanged={(cfg) =>
            setNetworkInfo({
              mode: cfg.mode || "HOST",
              port: cfg.hostPort || 8080,
            })
          }
        />
      )}
    </div>
  );
};
