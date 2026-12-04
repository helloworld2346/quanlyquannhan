import React, { useState, useEffect, useMemo } from "react";
import {
  Shield,
  Trash2,
  X,
  CheckSquare,
  Square,
  Settings,
  RotateCcw,
  KeyRound,
  Search,
  Filter,
  HardDrive,
  Check,
  Building2,
  Users,
  RefreshCw,
  UserPlus,
  Plus,
  Lock,
  User,
  ChevronDown,
} from "lucide-react";
import { clear } from "idb-keyval";
import { DataBackupModal } from "./DataBackupModal";
import { UnitTreeSelect } from "./UnitTreeSelect";

const PERMISSION_TABS = [
  { id: "soldiers", label: "1. HỒ SƠ QUÂN NHÂN" },
  { id: "rewards_statistics", label: "2. THỐNG KÊ KHEN THƯỞNG" },
  { id: "disciplines_statistics", label: "3. THỐNG KÊ CHẤP HÀNH KỶ LUẬT" },
  { id: "party_members_list", label: "4. DANH SÁCH ĐẢNG VIÊN" },
  { id: "party_members_statistics", label: "5. THỐNG KÊ ĐẢNG VIÊN" },
  { id: "officers_list", label: "6. DANH SÁCH SĨ QUAN" },
  { id: "officer_evaluation", label: "7. THỐNG KÊ VÀ ĐÁNH GIÁ CÁN BỘ" },
  { id: "qncn_list", label: "8. DANH SÁCH QUÂN NHÂN CHUYÊN NGHIỆP" },
  { id: "qncn_evaluation", label: "9. THỐNG KÊ VÀ ĐÁNH GIÁ QNCN" },
  { id: "hsqcs_list", label: "10. DANH SÁCH HSQ-BS" },
  { id: "work_process_statistics", label: "11. THỐNG KÊ QUÁ TRÌNH CÔNG TÁC" },
  { id: "study_evaluation", label: "12. KẾT QUẢ HỌC TẬP" },
  { id: "daily_check", label: "13. BÁO CÁO QUÂN SỐ" },
  { id: "statistics", label: "14. THỐNG KÊ ĐƠN VỊ" },
  { id: "evaluation", label: "15. ĐÁNH GIÁ TƯ TƯỞNG" },
  { id: "user_management", label: "16. QUẢN LÝ TÀI KHOẢN" },
];

export const AdminUserManagement = ({
  availableUnits = [],
  unitTree = [],
}: any) => {
  const [users, setUsers] = useState<any[]>([]);
  const [selectedUser, setSelectedUser] = useState<any | null>(null);
  const [editingUnitUser, setEditingUnitUser] = useState<any | null>(null);
  const [showBackupModal, setShowBackupModal] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Modal tạo tài khoản con
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [newFullName, setNewFullName] = useState("");
  const [newRank, setNewRank] = useState("");
  const [newPosition, setNewPosition] = useState("");
  const [newUnit, setNewUnit] = useState("");
  const [newUsername, setNewUsername] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newUnitAccess, setNewUnitAccess] = useState<string[]>(["ALL"]);
  const [newCanEdit, setNewCanEdit] = useState(true);
  const [newAddError, setNewAddError] = useState("");

  // Bộ lọc tài khoản
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "ALL" | "approved" | "pending" | "rejected"
  >("ALL");

  // Bộ lọc tìm kiếm trong modal gán đơn vị
  const [unitSearch, setUnitSearch] = useState("");

  // Tải danh sách người dùng từ CSDL SQLite/Server và localStorage
  const fetchUsers = async () => {
    setIsRefreshing(true);
    let loadedUsers: any[] = [];
    if (window.electronAPI) {
      try {
        const dbRes = await window.electronAPI.loadDatabase();
        if (
          dbRes &&
          dbRes.success &&
          dbRes.data &&
          Array.isArray(dbRes.data.users)
        ) {
          loadedUsers = dbRes.data.users;
        }
      } catch (err) {
        console.error("Lỗi nạp danh sách tài khoản qua Electron API:", err);
      }
    }

    if (loadedUsers.length === 0) {
      loadedUsers = JSON.parse(localStorage.getItem("qltt_users") || "[]");
    } else {
      localStorage.setItem("qltt_users", JSON.stringify(loadedUsers));
    }

    setUsers(loadedUsers);
    setIsRefreshing(false);
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Hàm lưu đồng bộ người dùng vào cả LocalStorage và CSDL SQLite/Server
  const persistUsers = (updatedUsers: any[]) => {
    setUsers(updatedUsers);
    localStorage.setItem("qltt_users", JSON.stringify(updatedUsers));
    if (window.electronAPI) {
      window.electronAPI.saveDatabase({ users: updatedUsers }).catch((err) => {
        console.error("[AdminUserManagement] Lỗi lưu users lên CSDL:", err);
      });
    }
  };

  const handleUpdateUser = (username: string, field: string, value: any) => {
    const updatedUsers = users.map((u) =>
      u.username === username ? { ...u, [field]: value } : u,
    );
    persistUsers(updatedUsers);

    if (selectedUser && selectedUser.username === username) {
      setSelectedUser({ ...selectedUser, [field]: value });
    }
    if (editingUnitUser && editingUnitUser.username === username) {
      setEditingUnitUser({ ...editingUnitUser, [field]: value });
    }
  };

  const handleResetPassword = (username: string) => {
    const newPass = window.prompt(
      `Nhập mật khẩu mới cho tài khoản "${username}":`,
      "123456",
    );
    if (newPass !== null) {
      if (!newPass.trim()) {
        alert("Mật khẩu không được để trống!");
        return;
      }
      handleUpdateUser(username, "password", newPass.trim());
      alert(`Đã đặt lại mật khẩu cho tài khoản "${username}" thành công!`);
    }
  };

  const handleDeleteUser = (username: string) => {
    if (
      window.confirm(`Bạn có chắc chắn muốn xóa tài khoản ${username} không?`)
    ) {
      const updatedUsers = users.filter((u) => u.username !== username);
      persistUsers(updatedUsers);
      if (editingUnitUser?.username === username) setEditingUnitUser(null);
      if (selectedUser?.username === username) setSelectedUser(null);
    }
  };

  const handleAddChildAccount = (e: React.FormEvent) => {
    e.preventDefault();
    setNewAddError("");

    if (
      !newFullName.trim() ||
      !newRank.trim() ||
      !newPosition.trim() ||
      !newUnit.trim() ||
      !newUsername.trim() ||
      !newPassword.trim()
    ) {
      setNewAddError(
        "Vui lòng điền đầy đủ tất cả các trường thông tin bắt buộc (*)!",
      );
      return;
    }

    const trimmedUsername = newUsername.trim().toLowerCase();
    if (users.some((u) => u.username.toLowerCase() === trimmedUsername)) {
      setNewAddError(
        `Tên đăng nhập "${newUsername}" đã tồn tại trong hệ thống! Vui lòng chọn tên khác.`,
      );
      return;
    }

    const newUser = {
      username: trimmedUsername,
      password: newPassword.trim(),
      fullName: newFullName.trim(),
      unit: newUnit.trim(),
      rank: newRank.trim(),
      position: newPosition.trim(),
      role: "user",
      status: "approved", // Admin trực tiếp tạo nên phê duyệt ngay
      unitAccess: newUnitAccess.length === 0 ? ["ALL"] : newUnitAccess,
      canEdit: newCanEdit,
      tabPermissions: {},
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const nextUsers = [...users, newUser];
    persistUsers(nextUsers);

    alert(
      `✅ Tạo tài khoản cấp dưới "${newUsername}" thành công! Tài khoản đã được phê duyệt và có thể đăng nhập ngay.`,
    );
    setShowAddUserModal(false);
    setNewFullName("");
    setNewRank("");
    setNewPosition("");
    setNewUnit("");
    setNewUsername("");
    setNewPassword("");
    setNewUnitAccess(["ALL"]);
    setNewCanEdit(true);
    setNewAddError("");
  };

  const handleToggleUnit = (username: string, unit: string) => {
    const user = users.find((u) => u.username === username);
    if (!user) return;

    let currentUnits: string[] = [];
    if (Array.isArray(user.unitAccess)) {
      currentUnits = [...user.unitAccess];
    } else if (typeof user.unitAccess === "string" && user.unitAccess !== "") {
      currentUnits = user.unitAccess
        .split(",")
        .map((s: string) => s.trim())
        .filter(Boolean);
    }

    let newUnits: string[];

    if (unit === "ALL") {
      newUnits = ["ALL"];
    } else {
      currentUnits = currentUnits.filter((u) => u !== "ALL");
      if (currentUnits.includes(unit)) {
        newUnits = currentUnits.filter((u) => u !== unit);
      } else {
        newUnits = [...currentUnits, unit];
      }
    }

    handleUpdateUser(username, "unitAccess", newUnits);
  };

  const handleToggleAllUnitsForUser = (
    username: string,
    selectAll: boolean,
  ) => {
    if (selectAll) {
      handleUpdateUser(username, "unitAccess", ["ALL"]);
    } else {
      handleUpdateUser(username, "unitAccess", []);
    }
  };

  // Toggle xem/sửa cho từng tab
  const handleTogglePermission = (
    username: string,
    tabId: string,
    type: "view" | "edit",
  ) => {
    const user = users.find((u) => u.username === username);
    const tabPerms = user.tabPermissions || {};
    const currentPerm = tabPerms[tabId] || { view: true, edit: false };

    const updatedPerms = {
      ...tabPerms,
      [tabId]: {
        ...currentPerm,
        [type]: !currentPerm[type],
      },
    };

    handleUpdateUser(username, "tabPermissions", updatedPerms);
  };

  // Toggle tất cả
  const handleSetAllPermissions = (
    username: string,
    type: "view" | "edit",
    status: boolean,
  ) => {
    const user = users.find((u) => u.username === username);
    const tabPerms = { ...(user.tabPermissions || {}) };

    PERMISSION_TABS.forEach((tab) => {
      if (!tabPerms[tab.id]) {
        tabPerms[tab.id] = { view: true, edit: false };
      }
      tabPerms[tab.id][type] = status;
    });

    handleUpdateUser(username, "tabPermissions", tabPerms);
  };

  const handleClearAllDemoData = async () => {
    const ok = window.confirm(
      "⚠️ CẢNH BÁO BÀN GIAO MÁY MỚI / XÓA SẠCH DỮ LIỆU DEMO:\n\n" +
        "Bạn có chắc chắn muốn làm trống toàn bộ dữ liệu hệ thống (Hồ sơ quân nhân, các bảng đánh giá, nhật ký) không?\n" +
        "- Tên đơn vị sẽ được đặt lại mặc định là: BỘ QUỐC PHÒNG.\n" +
        "- Mọi dữ liệu thử nghiệm sẽ bị xóa sạch hoàn toàn để người dùng mới bắt đầu nhập.\n" +
        "- Tài khoản Quản trị viên (Admin) hiện tại vẫn được giữ lại.\n\n" +
        "Nhấn OK để thực hiện xóa sạch dữ liệu.",
    );
    if (ok) {
      try {
        await clear();
        localStorage.setItem("app_unit_level_1", "BỘ QUỐC PHÒNG");
        localStorage.removeItem("app_unit_level_2");
        localStorage.removeItem("last_saved_unit");
        alert(
          "✅ ĐÃ XÓA SẠCH DỮ LIỆU DEMO THÀNH CÔNG!\nPhần mềm đã trở về trạng thái cơ sở dữ liệu trống.",
        );
        window.location.reload();
      } catch (err) {
        console.error("Lỗi khi xóa dữ liệu:", err);
        alert("Có lỗi xảy ra khi xóa dữ liệu.");
      }
    }
  };

  // Lọc danh sách tài khoản theo tìm kiếm và trạng thái
  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const matchStatus = statusFilter === "ALL" || u.status === statusFilter;
      const q = searchTerm.toLowerCase();
      const matchSearch =
        !searchTerm ||
        (u.fullName && u.fullName.toLowerCase().includes(q)) ||
        (u.username && u.username.toLowerCase().includes(q)) ||
        (u.unit && u.unit.toLowerCase().includes(q)) ||
        (u.position && u.position.toLowerCase().includes(q));
      return matchStatus && matchSearch;
    });
  }, [users, searchTerm, statusFilter]);

  // Thống kê nhanh số tài khoản
  const userStats = useMemo(() => {
    const total = users.length;
    const pending = users.filter((u) => u.status === "pending").length;
    const approved = users.filter((u) => u.status === "approved").length;
    return { total, pending, approved };
  }, [users]);

  // Danh sách đơn vị lọc trong modal
  const modalFilteredUnits = useMemo(() => {
    if (!unitSearch.trim()) return availableUnits || [];
    const q = unitSearch.toLowerCase();
    return (availableUnits || []).filter((u: string) =>
      u.toLowerCase().includes(q),
    );
  }, [availableUnits, unitSearch]);

  const flatUnits = useMemo(() => {
    const units = (unitTree as any[]).filter((u) => u && u.isActive !== false);
    const byParent = new Map<string | null, any[]>();
    units.forEach((u) => {
      const key = u.parentId ?? null;
      if (!byParent.has(key)) byParent.set(key, []);
      byParent.get(key)!.push(u);
    });
    const result: {
      id: string;
      name: string;
      depth: number;
      hasChildren: boolean;
    }[] = [];
    const visited = new Set<string>();
    const walk = (parentId: string | null, depth: number) => {
      (byParent.get(parentId) || []).forEach((u) => {
        if (visited.has(u.id)) return;
        visited.add(u.id);
        result.push({
          id: u.id,
          name: u.name,
          depth,
          hasChildren: byParent.has(u.id),
        });
        walk(u.id, depth + 1);
      });
    };
    walk(null, 0);
    // Fallback: chưa cấu hình đơn vị → dùng tên từ availableUnits
    if (result.length === 0) {
      return (availableUnits as string[]).map((name, i) => ({
        id: `flat-${i}`,
        name,
        depth: 0,
        hasChildren: false,
      }));
    }
    return result;
  }, [unitTree, availableUnits]);

  return (
    <div className="space-y-6 animate-in fade-in duration-500 font-sans">
      {/* BANNER HEADER */}

      {/* THANH CÔNG CỤ TÌM KIẾM, LỌC VÀ THỐNG KÊ TÀI KHOẢN */}
      <div className="space-y-4">
        {/* HEADER QUẢN LÝ TÀI KHOẢN */}
        <div className="relative z-20 flex flex-col lg:flex-row justify-between items-stretch lg:items-center gap-4 bg-white/10 backdrop-blur-md p-4 sm:p-6 rounded-2xl sm:rounded-[2rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)]">
          {/* Tiêu đề */}
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <div className="p-2.5 sm:p-3 bg-yellow-400/20 border border-yellow-400/50 rounded-xl text-yellow-400 shadow-[0_0_15px_rgba(250,204,21,0.3)] shrink-0">
              <Shield size={24} />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-xl font-black text-yellow-400 uppercase drop-shadow-md leading-tight">
                QUẢN LÝ TÀI KHOẢN & PHÂN QUYỀN HỆ THỐNG
              </h2>
              <p className="text-[11px] sm:text-xs font-bold text-white/80 uppercase tracking-wider sm:tracking-widest mt-0.5">
                Dành riêng cho Quản trị viên (Admin)
              </p>
            </div>
          </div>

          {/* Cụm nút chức năng: luôn xếp 2 hàng × 2 nút từ sm trở lên */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full lg:w-auto shrink-0">
            {/* Hàng 1 - Nút 1: Thêm tài khoản con */}
            <button
                type="button"
                onClick={() => {
                  setNewFullName("");
                  setNewRank("");
                  setNewPosition("");
                  setNewUnit("");
                  setNewUsername("");
                  setNewPassword("");
                  setNewUnitAccess(["ALL"]);
                  setNewCanEdit(true);
                  setNewAddError("");
                  setShowAddUserModal(true);
                }}
                className="w-full px-4 py-2.5 sm:py-3 bg-yellow-400 hover:bg-yellow-300 text-black border border-yellow-400 font-black rounded-xl sm:rounded-2xl text-xs uppercase tracking-wider flex items-center justify-center gap-2 whitespace-nowrap transition-all active:scale-95 shadow-[0_0_15px_rgba(250,204,21,0.3)]"
                title="Tạo trực tiếp tài khoản cấp dưới (tài khoản con) và phê duyệt sử dụng ngay"
            >
              <UserPlus size={16} className="shrink-0" />
              <span>+ Thêm tài khoản con</span>
            </button>

            {/* Hàng 1 - Nút 2: Làm mới */}
            <button
                type="button"
                onClick={fetchUsers}
                disabled={isRefreshing}
                className="w-full px-4 py-2.5 sm:py-3 bg-white/5 hover:bg-white/10 text-white border border-white/20 rounded-xl sm:rounded-2xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 whitespace-nowrap backdrop-blur-md transition-all active:scale-95 shadow-sm disabled:opacity-60"
                title="Đồng bộ nạp lại danh sách tài khoản mới nhất từ Máy chủ / CSDL SQLite"
            >
              <RefreshCw
                  size={15}
                  className={`shrink-0 text-yellow-400 ${isRefreshing ? "animate-spin" : ""}`}
              />
              <span>{isRefreshing ? "Đang đồng bộ..." : "Làm mới"}</span>
            </button>

            {/* Hàng 2 - Nút 3: Liên kết & Sao lưu CSDL ổ cứng */}
            <button
                type="button"
                onClick={() => setShowBackupModal(true)}
                className="w-full px-4 py-2.5 sm:py-3 bg-yellow-400/20 hover:bg-yellow-400/30 text-yellow-400 border border-yellow-400/50 rounded-xl sm:rounded-2xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 whitespace-nowrap backdrop-blur-md transition-all active:scale-95 shadow-[0_0_15px_rgba(250,204,21,0.2)]"
                title="Đưa CSDL ra file ngoài ổ cứng máy tính để lưu trữ lâu dài hoặc liên kết nạp dữ liệu"
            >
              <HardDrive size={16} className="shrink-0" />
              <span>Liên kết & Sao lưu CSDL Ổ cứng</span>
            </button>

            {/* Hàng 2 - Nút 4: Xóa dữ liệu mẫu */}
            <button
                type="button"
                onClick={handleClearAllDemoData}
                className="w-full px-4 py-2.5 sm:py-3 bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/40 rounded-xl sm:rounded-2xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 whitespace-nowrap backdrop-blur-md transition-all active:scale-95 shadow-lg"
                title="Xóa sạch toàn bộ dữ liệu mẫu trong máy để chuẩn bị gửi cho đơn vị khác cài đặt"
            >
              <RotateCcw size={16} className="shrink-0" />
              <span>Xóa sạch dữ liệu mẫu</span>
            </button>
          </div>
        </div>

        {/* THANH CÔNG CỤ TÌM KIẾM, LỌC VÀ THỐNG KÊ TÀI KHOẢN */}
        <div className="bg-white/10 backdrop-blur-md p-3 sm:p-4 rounded-2xl sm:rounded-[2rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)] flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-3 sm:gap-4">
          {/* Thống kê đếm tài khoản — Đưa lên trên ở mobile như 3 thẻ KPI đều nhau, nằm bên phải ở xl+ */}
          <div className="grid grid-cols-3 gap-2 sm:gap-2.5 w-full xl:w-auto xl:order-2 shrink-0">
            <div className="px-2.5 sm:px-3.5 py-2 bg-white/5 border border-white/10 rounded-xl flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5">
              <span className="text-[10px] text-white/70 font-bold uppercase whitespace-nowrap">
                Tổng số:
              </span>
              <span className="text-xs sm:text-sm font-black text-white">
                {userStats.total}
              </span>
            </div>

            <div
              className={`px-2.5 sm:px-3.5 py-2 rounded-xl border flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 ${
                userStats.pending > 0
                  ? "bg-amber-500/20 border-amber-500/50 text-amber-400 animate-pulse shadow-[0_0_10px_rgba(245,158,11,0.3)]"
                  : "bg-white/5 border-white/10 text-white/70"
              }`}
            >
              <span className="text-[10px] font-bold uppercase whitespace-nowrap">
                Chờ duyệt:
              </span>
              <span className="text-xs sm:text-sm font-black">
                {userStats.pending}
              </span>
            </div>

            <div className="px-2.5 sm:px-3.5 py-2 bg-green-500/10 border border-green-500/30 rounded-xl text-green-400 flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5">
              <span className="text-[10px] font-bold uppercase whitespace-nowrap">
                Đã duyệt:
              </span>
              <span className="text-xs sm:text-sm font-black">
                {userStats.approved}
              </span>
            </div>
          </div>

          {/* Bộ tìm kiếm và lọc */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 flex-1 min-w-0 xl:order-1">
            <div className="flex items-center bg-white/10 border border-white/20 rounded-xl px-3.5 sm:px-4 py-2.5 shadow-inner focus-within:border-yellow-400/50 transition-all flex-1 min-w-0 xl:max-w-lg">
              <Search className="text-white/60 mr-2 shrink-0" size={18} />
              <input
                type="text"
                placeholder="Tìm tài khoản theo tên, username, chức vụ, đơn vị..."
                className="w-full bg-transparent outline-none text-xs font-bold text-white placeholder-white/50 min-w-0"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="relative flex items-center shrink-0 sm:w-[210px]">
              <Filter
                size={15}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-yellow-400"
              />
              <select
                value={statusFilter}
                onChange={(e: any) => setStatusFilter(e.target.value)}
                className="w-full pl-9 pr-8 py-2.5 rounded-xl border border-white/20 bg-black/60 text-yellow-400 text-xs font-bold outline-none cursor-pointer appearance-none truncate"
              >
                <option value="ALL" className="bg-zinc-900 text-white">
                  Trạng thái: Tất cả
                </option>
                <option value="pending" className="bg-zinc-900 text-white">
                  ⏳ Đang chờ duyệt ({userStats.pending})
                </option>
                <option value="approved" className="bg-zinc-900 text-white">
                  ✅ Đã phê duyệt ({userStats.approved})
                </option>
                <option value="rejected" className="bg-zinc-900 text-white">
                  ❌ Từ chối
                </option>
              </select>
              <ChevronDown
                size={14}
                className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-yellow-400/70"
              />
            </div>
          </div>
        </div>
      </div>

      {/* TABLE DANH SÁCH TÀI KHOẢN (ĐƯỢC TỐI ƯU GỌN GÀNG, KHÔNG BỊ TRÀN TAG ĐƠN VỊ) */}
      <div className="bg-white/10 backdrop-blur-md rounded-[2.5rem] border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)] overflow-hidden">
        <div className="overflow-x-auto min-h-[350px] custom-scrollbar">
          <table className="w-full text-left">
            <thead className="bg-white/5 border-b border-white/10">
              <tr>
                <th className="px-6 py-5 text-[10px] font-black text-yellow-400 uppercase tracking-widest w-1/4">
                  Người dùng
                </th>
                <th className="px-4 py-5 text-[10px] font-black text-yellow-400 uppercase tracking-widest text-center w-36">
                  Trạng thái
                </th>
                <th className="px-4 py-5 text-[10px] font-black text-yellow-400 uppercase tracking-widest">
                  Đơn vị quản lý (Bộ lọc đơn vị)
                </th>
                <th className="px-4 py-5 text-[10px] font-black text-yellow-400 uppercase tracking-widest text-center w-36">
                  Phân quyền chi tiết
                </th>
                <th className="px-6 py-5 text-[10px] font-black text-yellow-400 uppercase tracking-widest text-right w-28">
                  Thao tác
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-12 text-center text-white hover:text-white text-xs italic"
                  >
                    Không tìm thấy tài khoản nào phù hợp với điều kiện tìm kiếm.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u: any) => {
                  const currentAccess = Array.isArray(u.unitAccess)
                    ? u.unitAccess
                    : u.unitAccess
                      ? u.unitAccess
                          .split(",")
                          .map((s: string) => s.trim())
                          .filter(Boolean)
                      : [];
                  const hasAllAccess = currentAccess.includes("ALL");

                  return (
                    <tr
                      key={u.username}
                      className="hover:bg-white/5 transition-colors"
                    >
                      {/* Cột 1: Thông tin người dùng */}
                      <td className="px-6 py-4 align-middle">
                        <div className="font-black text-white uppercase text-sm drop-shadow-sm flex items-center gap-2">
                          {u.fullName || u.username}
                          {u.role === "admin" && (
                            <span className="bg-red-500/20 text-red-400 px-2 py-0.5 rounded text-[9px] border border-red-500/30">
                              ADMIN
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-yellow-500 font-bold mt-1">
                          {u.position || "Chưa rõ"} - {u.unit || "Chưa rõ"}{" "}
                          (User:{" "}
                          <span className="font-mono text-white">
                            {u.username}
                          </span>
                          )
                        </div>
                      </td>

                      {/* Cột 2: Trạng thái duyệt */}
                      <td className="px-4 py-4 text-center align-middle">
                        <select
                          value={u.status}
                          onChange={(e) =>
                            handleUpdateUser(
                              u.username,
                              "status",
                              e.target.value,
                            )
                          }
                          disabled={u.role === "admin"}
                          className={`text-xs font-black p-2 rounded-xl outline-none cursor-pointer appearance-none text-center border transition-all ${
                            u.status === "approved"
                              ? "bg-green-500/15 text-green-400 border-green-500/40 shadow-[0_0_10px_rgba(34,197,94,0.15)]"
                              : u.status === "pending"
                                ? "bg-amber-500/20 text-amber-400 border-amber-500/50 animate-pulse shadow-[0_0_12px_rgba(245,158,11,0.3)]"
                                : "bg-red-500/15 text-red-400 border-red-500/40"
                          }`}
                        >
                          <option
                            value="approved"
                            className="bg-gray-900 text-white"
                          >
                            ✅ Đã Duyệt
                          </option>
                          <option
                            value="pending"
                            className="bg-gray-900 text-white"
                          >
                            ⏳ Chờ Duyệt
                          </option>
                          <option
                            value="rejected"
                            className="bg-gray-900 text-white"
                          >
                            ❌ Từ chối
                          </option>
                        </select>
                      </td>

                      {/* Cột 3: Đơn vị quản lý (ĐƯỢC THIẾT KẾ RÚT GỌN GỌN GÀNG, BẤM ĐỂ MỞ MODAL GÁN ĐƠN VỊ) */}
                      <td className="px-4 py-4 align-middle">
                        {u.role === "admin" ? (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-yellow-400/20 text-yellow-400 border border-yellow-400/40 rounded-xl text-xs font-black uppercase tracking-wider">
                            ⭐ Tất cả đơn vị (Admin)
                          </span>
                        ) : hasAllAccess ? (
                          <div className="flex items-center gap-3">
                            <span className="inline-flex items-center gap-1 px-3 py-1.5 bg-yellow-400/20 text-yellow-400 border border-yellow-400/40 rounded-xl text-xs font-black uppercase tracking-wider">
                              ⭐ Toàn Đơn Vị (ALL)
                            </span>
                            <button
                              onClick={() => setEditingUnitUser(u)}
                              className="px-2.5 py-1 text-[10px] font-bold text-white hover:text-yellow-400 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition"
                            >
                              Chỉnh sửa
                            </button>
                          </div>
                        ) : (
                          <div className="flex flex-wrap items-center gap-2">
                            {currentAccess.length > 0 ? (
                              <>
                                <span className="px-2.5 py-1 bg-blue-500/20 text-blue-400 border border-blue-500/40 rounded-lg text-xs font-black">
                                  {currentAccess.length} đơn vị được gán
                                </span>

                                {/* Hiển thị 2 đơn vị đầu tiên */}
                                {currentAccess
                                  .slice(0, 2)
                                  .map((unitName: string) => (
                                    <span
                                      key={unitName}
                                      className="px-2 py-0.5 bg-zinc-800 text-white border border-white/10 rounded text-[10px] font-bold truncate max-w-[120px]"
                                    >
                                      {unitName}
                                    </span>
                                  ))}

                                {currentAccess.length > 2 && (
                                  <span className="text-[10px] text-white hover:text-white font-bold">
                                    +{currentAccess.length - 2} khác
                                  </span>
                                )}

                                <button
                                  onClick={() => setEditingUnitUser(u)}
                                  className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-yellow-400 border border-yellow-400/30 rounded-xl text-[10px] font-black uppercase tracking-wider transition ml-1"
                                >
                                  ⚙️ Đổi đơn vị
                                </button>
                              </>
                            ) : (
                              <button
                                onClick={() => setEditingUnitUser(u)}
                                className="px-3.5 py-1.5 bg-yellow-400/15 hover:bg-yellow-400/25 text-yellow-400 border border-yellow-400/40 rounded-xl text-xs font-black uppercase tracking-wider transition flex items-center gap-1.5"
                              >
                                + Gán đơn vị quản lý
                              </button>
                            )}
                          </div>
                        )}
                      </td>

                      {/* Cột 4: Phân quyền chi tiết */}
                      <td className="px-4 py-4 text-center align-middle">
                        {u.role === "admin" ? (
                          <span className="text-xs font-bold text-white italic">
                            Full quyền Admin
                          </span>
                        ) : (
                          <button
                            onClick={() => setSelectedUser(u)}
                            className="bg-yellow-400/20 hover:bg-yellow-400/30 text-yellow-400 border border-yellow-400/30 px-3 py-2 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-1.5 mx-auto transition shadow-sm active:scale-95"
                          >
                            <Settings size={14} /> Phân quyền
                          </button>
                        )}
                      </td>

                      {/* Cột 5: Thao tác */}
                      <td className="px-6 py-4 text-right align-middle">
                        <div className="flex justify-end items-center gap-2">
                          <button
                            onClick={() => handleResetPassword(u.username)}
                            className="p-2 text-yellow-400 bg-yellow-400/10 border border-yellow-400/20 rounded-xl hover:bg-yellow-400/30 transition shadow-sm"
                            title="Đặt lại mật khẩu cho tài khoản này"
                          >
                            <KeyRound size={16} />
                          </button>
                          {u.role !== "admin" && (
                            <button
                              onClick={() => handleDeleteUser(u.username)}
                              className="p-2 text-red-400 bg-red-400/10 border border-red-400/20 rounded-xl hover:bg-red-400/30 transition shadow-sm"
                              title="Xóa tài khoản này vĩnh viễn"
                            >
                              <Trash2 size={16} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL GÁN ĐƠN VỊ QUẢN LÝ (CHUYÊN BIỆT, CÓ Ô TÌM KIẾM, CUỘN MƯỢT, KHÔNG LÀM VỠ GIAO DIỆN) */}
      {editingUnitUser && (
        <div className="fixed inset-0 z-[1050] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 font-sans animate-in fade-in duration-300">
          <div className="bg-zinc-900 border border-white/20 rounded-[2.5rem] w-full max-w-2xl max-h-[85vh] overflow-hidden flex flex-col shadow-[0_20px_50px_rgba(0,0,0,0.6)]">
            {/* Modal Header */}
            <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/5">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-yellow-400/20 text-yellow-400 rounded-xl border border-yellow-400/30">
                  <Building2 size={20} />
                </div>
                <div>
                  <h3 className="text-base font-black text-yellow-400 uppercase tracking-tight">
                    GÁN ĐƠN VỊ QUẢN LÝ CHO TÀI KHOẢN
                  </h3>
                  <p className="text-xs font-bold text-white mt-0.5">
                    {editingUnitUser.fullName || editingUnitUser.username} (
                    {editingUnitUser.username}) -{" "}
                    {editingUnitUser.unit || "Chưa rõ đơn vị"}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setEditingUnitUser(null)}
                className="p-2 bg-white/10 hover:bg-white/20 border border-white/10 text-white hover:text-white rounded-full transition-all"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Search & Quick Actions */}
            <div className="p-4 bg-black/30 border-b border-white/10 flex flex-wrap gap-3 items-center justify-between">
              <div className="flex items-center bg-zinc-800/90 border border-white/20 rounded-xl px-3 py-2 flex-1 min-w-[200px]">
                <Search
                  size={16}
                  className="text-white hover:text-white mr-2"
                />
                <input
                  type="text"
                  placeholder="Tìm nhanh đơn vị..."
                  className="w-full bg-transparent outline-none text-xs font-bold text-white placeholder-gray-500"
                  value={unitSearch}
                  onChange={(e) => setUnitSearch(e.target.value)}
                />
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    handleToggleAllUnitsForUser(editingUnitUser.username, true)
                  }
                  className="px-3 py-2 bg-yellow-400/20 hover:bg-yellow-400/30 text-yellow-400 border border-yellow-400/40 rounded-xl text-[10px] font-black uppercase tracking-wider transition"
                >
                  ⭐ Chọn Tất Cả
                </button>
                <button
                  onClick={() =>
                    handleToggleAllUnitsForUser(editingUnitUser.username, false)
                  }
                  className="px-3 py-2 bg-zinc-800 hover:bg-zinc-700 text-white border border-white/10 rounded-xl text-[10px] font-black uppercase tracking-wider transition"
                >
                  Bỏ Chọn Hết
                </button>
              </div>
            </div>

            {/* Modal Unit Checkboxes Grid */}
            <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
              {(() => {
                const currentAccess = Array.isArray(editingUnitUser.unitAccess)
                  ? editingUnitUser.unitAccess
                  : editingUnitUser.unitAccess
                    ? editingUnitUser.unitAccess
                        .split(",")
                        .map((s: string) => s.trim())
                        .filter(Boolean)
                    : [];
                const hasAllAccess = currentAccess.includes("ALL");

                return (
                  <div className="space-y-4">
                    {/* Tùy chọn quyền Tất cả đơn vị */}
                    <div
                      onClick={() =>
                        handleToggleUnit(editingUnitUser.username, "ALL")
                      }
                      className={`p-4 rounded-2xl border cursor-pointer transition-all flex items-center justify-between ${
                        hasAllAccess
                          ? "bg-yellow-400/20 border-yellow-400/60 shadow-[0_0_15px_rgba(250,204,21,0.2)]"
                          : "bg-white/5 border-white/10 hover:border-white/30"
                      }`}
                    >
                      <div>
                        <span className="text-sm font-black text-yellow-400 uppercase tracking-wider flex items-center gap-2">
                          ⭐ QUYỀN TRUY CẬP TOÀN ĐƠN VỊ (ALL)
                        </span>
                        <p className="text-[10px] text-white mt-1 font-bold">
                          Cho phép tài khoản này xem và quản lý quân nhân thuộc
                          tất cả các đơn vị trong hệ thống
                        </p>
                      </div>
                      <div
                        className={`w-6 h-6 rounded-lg border flex items-center justify-center ${
                          hasAllAccess
                            ? "bg-yellow-400 border-yellow-400 text-black"
                            : "border-white/30"
                        }`}
                      >
                        {hasAllAccess && (
                          <Check size={16} className="stroke-[3]" />
                        )}
                      </div>
                    </div>

                    <div className="border-t border-white/10 pt-4">
                      <p className="text-xs font-black text-white hover:text-white uppercase tracking-wider mb-3">
                        Hoặc chọn các đơn vị cụ thể ({modalFilteredUnits.length}{" "}
                        đơn vị hiển thị):
                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-80 overflow-y-auto custom-scrollbar pr-1">
                        {modalFilteredUnits.map((unitName: string) => {
                          const isSelected =
                            !hasAllAccess && currentAccess.includes(unitName);
                          return (
                            <div
                              key={unitName}
                              onClick={() =>
                                handleToggleUnit(
                                  editingUnitUser.username,
                                  unitName,
                                )
                              }
                              className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                                isSelected
                                  ? "bg-blue-500/20 border-blue-500/60 text-blue-300 shadow-[0_0_10px_rgba(59,130,246,0.2)]"
                                  : "bg-white/5 border-white/10 hover:border-white/20 text-white hover:text-white"
                              }`}
                            >
                              <span className="text-xs font-extrabold truncate mr-2">
                                {unitName}
                              </span>
                              <div
                                className={`w-5 h-5 rounded border shrink-0 flex items-center justify-center ${
                                  isSelected
                                    ? "bg-blue-500 border-blue-500 text-white"
                                    : "border-white/30"
                                }`}
                              >
                                {isSelected && (
                                  <Check size={14} className="stroke-[3]" />
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-white/10 bg-white/5 flex justify-end">
              <button
                onClick={() => setEditingUnitUser(null)}
                className="px-6 py-2.5 bg-yellow-400 hover:bg-yellow-500 text-black text-xs font-black uppercase tracking-wider rounded-xl transition shadow-lg active:scale-95"
              >
                Xác nhận & Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL CẤP QUYỀN TRUY CẬP CHI TIẾT */}
      {selectedUser && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 font-sans animate-in fade-in duration-300">
          <div className="bg-zinc-900 border border-white/20 rounded-[2.5rem] w-full max-w-2xl max-h-[85vh] overflow-hidden flex flex-col shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
            {/* Modal Header */}
            <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/5">
              <div>
                <h3 className="text-lg font-black text-yellow-400 uppercase tracking-tight">
                  CẤP QUYỀN TRUY CẬP CHI TIẾT
                </h3>
                <p className="text-xs font-bold text-white hover:text-white mt-1 uppercase">
                  Tài khoản: {selectedUser.fullName || selectedUser.username} (
                  {selectedUser.username})
                </p>
              </div>
              <button
                onClick={() => setSelectedUser(null)}
                className="p-2 bg-white/10 hover:bg-white/20 border border-white/10 text-white hover:text-white rounded-full transition-all"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Action Buttons */}
            <div className="px-6 py-3 bg-black/20 border-b border-white/10 flex flex-wrap gap-2 justify-end">
              <button
                onClick={() =>
                  handleSetAllPermissions(selectedUser.username, "view", true)
                }
                className="px-2.5 py-1.5 bg-yellow-400/10 hover:bg-yellow-400/20 text-yellow-400 border border-yellow-400/20 rounded-lg text-[10px] font-black uppercase tracking-wider transition"
              >
                Hiện Tất Cả
              </button>
              <button
                onClick={() =>
                  handleSetAllPermissions(selectedUser.username, "view", false)
                }
                className="px-2.5 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-white hover:text-white border border-white/10 rounded-lg text-[10px] font-black uppercase tracking-wider transition"
              >
                Ẩn Tất Cả
              </button>
              <div className="w-px h-5 bg-white/20 mx-1 align-middle mt-1.5"></div>
              <button
                onClick={() =>
                  handleSetAllPermissions(selectedUser.username, "edit", true)
                }
                className="px-2.5 py-1.5 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 border border-blue-500/20 rounded-lg text-[10px] font-black uppercase tracking-wider transition"
              >
                Cho Sửa Tất Cả
              </button>
              <button
                onClick={() =>
                  handleSetAllPermissions(selectedUser.username, "edit", false)
                }
                className="px-2.5 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-white hover:text-white border border-white/10 rounded-lg text-[10px] font-black uppercase tracking-wider transition"
              >
                Cấm Sửa Tất Cả
              </button>
            </div>

            {/* Modal Table Content */}
            <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
              <table className="w-full text-left text-xs font-bold text-white">
                <thead className="bg-white/5 border-b border-white/10">
                  <tr className="text-[10px] font-black text-white hover:text-white uppercase tracking-widest">
                    <th className="px-4 py-3">Hạng mục / Chức năng</th>
                    <th className="px-4 py-3 text-center w-24">Quyền Xem</th>
                    <th className="px-4 py-3 text-center w-24">Quyền Sửa</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {PERMISSION_TABS.map((tab) => {
                    const tabPerms = selectedUser.tabPermissions || {};
                    const perm = tabPerms[tab.id] || {
                      view: true,
                      edit: false,
                    };

                    return (
                      <tr
                        key={tab.id}
                        className="hover:bg-white/5 transition-colors"
                      >
                        <td className="px-4 py-4 text-white text-sm font-black uppercase tracking-tight">
                          {tab.label}
                        </td>

                        {/* Quyền Xem */}
                        <td className="px-4 py-4 text-center align-middle">
                          <button
                            onClick={() =>
                              handleTogglePermission(
                                selectedUser.username,
                                tab.id,
                                "view",
                              )
                            }
                            className="p-1 rounded text-yellow-400 hover:bg-yellow-400/10 transition inline-block align-middle"
                          >
                            {perm.view !== false ? (
                              <CheckSquare size={20} />
                            ) : (
                              <Square className="text-white" size={20} />
                            )}
                          </button>
                        </td>

                        {/* Quyền Sửa */}
                        <td className="px-4 py-4 text-center align-middle">
                          <button
                            onClick={() =>
                              handleTogglePermission(
                                selectedUser.username,
                                tab.id,
                                "edit",
                              )
                            }
                            className="p-1 rounded text-blue-400 hover:bg-blue-400/10 transition inline-block align-middle"
                          >
                            {perm.edit === true ? (
                              <CheckSquare size={20} />
                            ) : (
                              <Square className="text-white" size={20} />
                            )}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Modal Footer */}
            <div className="p-6 border-t border-white/10 bg-white/5 flex justify-end">
              <button
                onClick={() => setSelectedUser(null)}
                className="px-6 py-3 bg-yellow-400 hover:bg-yellow-500 text-black text-xs font-black uppercase tracking-widest rounded-xl transition shadow-lg active:scale-95"
              >
                Xác nhận & Lưu lại
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL THÊM TÀI KHOẢN CẤP DƯỚI (TÀI KHOẢN CON) */}
      {showAddUserModal && (
          <div className="fixed inset-0 z-[1100] flex items-center justify-center bg-slate-950/55 backdrop-blur-md p-3 sm:p-4 font-sans animate-in fade-in duration-300">
            <div className="w-full max-w-xl max-h-[90vh] rounded-2xl sm:rounded-[2rem] bg-[#0d274b]/80 backdrop-blur-2xl backdrop-saturate-150 border border-white/25 shadow-[0_24px_60px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.25)] overflow-hidden flex flex-col">

              {/* Header giống modal cha */}
              <div className="px-5 sm:px-6 py-4 border-b border-white/15 bg-white/[0.06] flex justify-between items-center gap-3 shrink-0">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-1 h-7 bg-yellow-400 rounded-full shrink-0" />
                  <div className="p-2.5 bg-yellow-400/20 text-yellow-400 rounded-xl border border-yellow-400/40 shadow-[0_0_15px_rgba(250,204,21,0.2)] shrink-0">
                    <UserPlus size={20} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm sm:text-base font-black text-yellow-400 uppercase tracking-tight leading-tight drop-shadow">
                      THÊM TÀI KHOẢN CẤP DƯỚI (TÀI KHOẢN CON)
                    </h3>
                    <p className="text-[11px] sm:text-xs font-bold text-white/80 mt-0.5">
                      Tài khoản do Admin trực tiếp khởi tạo sẽ tự động được phê duyệt ngay
                    </p>
                  </div>
                </div>

                <button
                    type="button"
                    onClick={() => setShowAddUserModal(false)}
                    className="p-2 bg-white/10 hover:bg-white/20 border border-white/15 text-white/80 hover:text-white rounded-full transition-all active:scale-95 shrink-0"
                    title="Đóng"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Form Body — scroll được */}
              <form
                  id="add-user-form"
                  onSubmit={handleAddChildAccount}
                  className="flex-1 min-h-0 overflow-y-auto p-5 sm:p-6 space-y-4 custom-scrollbar text-xs"
              >
                {newAddError && (
                    <div className="p-3 bg-red-500/20 border border-red-400/50 rounded-xl text-red-200 font-bold text-center animate-shake">
                      {newAddError}
                    </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="sm:col-span-2 space-y-1.5">
                    <label className="block text-yellow-400 font-extrabold uppercase tracking-wider text-[10px]">
                      Họ và tên quân nhân / Cán bộ *
                    </label>
                    <input
                        type="text"
                        placeholder="Ví dụ: Nguyễn Văn A"
                        value={newFullName}
                        onChange={(e) => setNewFullName(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl bg-white/10 focus:bg-white/15 border border-white/20 focus:border-yellow-400/80 outline-none text-white placeholder-white/50 font-bold shadow-inner transition-all"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-yellow-400 font-extrabold uppercase tracking-wider text-[10px]">
                      Cấp bậc *
                    </label>
                    <input
                        type="text"
                        placeholder="Ví dụ: Đại úy, Thượng úy..."
                        value={newRank}
                        onChange={(e) => setNewRank(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl bg-white/10 focus:bg-white/15 border border-white/20 focus:border-yellow-400/80 outline-none text-white placeholder-white/50 font-bold shadow-inner transition-all"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-yellow-400 font-extrabold uppercase tracking-wider text-[10px]">
                      Chức vụ *
                    </label>
                    <input
                        type="text"
                        placeholder="Ví dụ: Trợ lý cán bộ, ĐĐT..."
                        value={newPosition}
                        onChange={(e) => setNewPosition(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl bg-white/10 focus:bg-white/15 border border-white/20 focus:border-yellow-400/80 outline-none text-white placeholder-white/50 font-bold shadow-inner transition-all"
                    />
                  </div>

                  {/* Kéo full 2 cột thay vì bị kẹt 1 cột như bản cũ */}
                  <div className="sm:col-span-2 space-y-1.5">
                    <label className="block text-yellow-400 font-extrabold uppercase tracking-wider text-[10px]">
                      Tên Đơn vị đang công tác *
                    </label>
                    <UnitTreeSelect
                        units={flatUnits}
                        value={newUnit}
                        onChange={setNewUnit}
                        variant="filter"
                        className="w-full"
                    />
                  </div>

                  <div className="sm:col-span-2 border-t border-white/15 pt-3.5 space-y-1.5">
                    <label className="block text-yellow-400 font-extrabold uppercase tracking-wider text-[10px]">
                      Tên đăng nhập hệ thống (Username) *
                    </label>
                    <input
                        type="text"
                        placeholder="Ví dụ: cbt_banchinhtri hoặc nguyen_van_a"
                        value={newUsername}
                        onChange={(e) => setNewUsername(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl bg-white/10 focus:bg-white/15 border border-white/20 focus:border-yellow-400/80 outline-none text-white placeholder-white/50 font-bold shadow-inner transition-all"
                    />
                  </div>

                  <div className="sm:col-span-2 space-y-1.5">
                    <label className="block text-yellow-400 font-extrabold uppercase tracking-wider text-[10px]">
                      Mật khẩu đăng nhập *
                    </label>
                    <input
                        type="password"
                        placeholder="Nhập mật khẩu cho tài khoản..."
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl bg-white/10 focus:bg-white/15 border border-white/20 focus:border-yellow-400/80 outline-none text-white placeholder-white/50 font-bold shadow-inner transition-all"
                    />
                  </div>
                </div>

                {/* Phân quyền đơn vị quản lý ban đầu */}
                <div className="border-t border-white/15 pt-4 space-y-2.5">
                  <label className="block text-yellow-400 font-extrabold uppercase tracking-wider text-[10px]">
                    Quyền xem đơn vị trong hồ sơ quân nhân:
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <label
                        className={`flex items-center gap-2.5 p-3 rounded-xl border cursor-pointer text-xs font-bold transition-all ${
                            newUnitAccess.includes("ALL")
                                ? "bg-yellow-400/15 border-yellow-400/50 text-yellow-300"
                                : "bg-white/[0.06] border-white/15 text-white/80 hover:bg-white/10"
                        }`}
                    >
                      <input
                          type="radio"
                          name="newUnitAccessMode"
                          checked={newUnitAccess.includes("ALL")}
                          onChange={() => setNewUnitAccess(["ALL"])}
                          className="accent-yellow-400 w-4 h-4 shrink-0"
                      />
                      <span>Toàn đơn vị (Xem tất cả)</span>
                    </label>

                    <label
                        className={`flex items-center gap-2.5 p-3 rounded-xl border cursor-pointer text-xs font-bold transition-all ${
                            !newUnitAccess.includes("ALL")
                                ? "bg-yellow-400/15 border-yellow-400/50 text-yellow-300"
                                : "bg-white/[0.06] border-white/15 text-white/80 hover:bg-white/10"
                        }`}
                    >
                      <input
                          type="radio"
                          name="newUnitAccessMode"
                          checked={!newUnitAccess.includes("ALL")}
                          onChange={() => setNewUnitAccess(newUnit ? [newUnit] : [])}
                          className="accent-yellow-400 w-4 h-4 shrink-0"
                      />
                      <span className="truncate">
                Chỉ đơn vị ({newUnit || "Đơn vị chọn ở trên"})
              </span>
                    </label>
                  </div>
                </div>
              </form>

              {/* Footer cố định giống modal cha */}
              <div className="px-5 sm:px-6 py-4 border-t border-white/15 bg-white/[0.05] flex justify-end gap-2.5 shrink-0">
                <button
                    type="button"
                    onClick={() => setShowAddUserModal(false)}
                    className="px-5 py-2.5 bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all active:scale-95"
                >
                  Hủy bỏ
                </button>
                <button
                    type="submit"
                    form="add-user-form"
                    className="px-6 py-2.5 bg-yellow-400 hover:bg-yellow-300 text-black text-xs font-black uppercase tracking-wider rounded-xl transition-all shadow-[0_0_18px_rgba(250,204,21,0.35)] active:scale-95"
                >
                  Tạo tài khoản ngay
                </button>
              </div>
            </div>
          </div>
      )}

      {/* MODAL LIÊN KẾT & SAO LƯU CƠ SỞ DỮ LIỆU NGOÀI Ổ CỨNG (YÊU CẦU 7) */}
      <DataBackupModal
        isOpen={showBackupModal}
        onClose={() => setShowBackupModal(false)}
      />
    </div>
  );
};
