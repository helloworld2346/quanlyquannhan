import React, { useState, useEffect, useRef } from "react";
import {
  Database,
  Download,
  Upload,
  HardDrive,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  X,
  FileText,
  Shield,
} from "lucide-react";
import { get, set, clear } from "idb-keyval";

interface DataBackupModalProps {
  isOpen?: boolean;
  onClose: () => void;
}

export const DataBackupModal: React.FC<DataBackupModalProps> = ({
  isOpen = true,
  onClose,
}) => {
  const [stats, setStats] = useState({
    soldiersCount: 0,
    evaluationsCount: 0,
    dailyRecordsCount: 0,
    usersCount: 0,
    totalSizeBytes: 0,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error" | "info";
    text: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      loadStats();
      setMessage(null);
    }
  }, [isOpen]);

  const loadStats = async () => {
    try {
      const soldiers = (await get("qltt_data_admin_soldiers")) || [];
      const evals = (await get("qltt_data_admin_evaluations")) || [];
      const daily = (await get("qltt_data_admin_daily")) || {};
      const users = JSON.parse(localStorage.getItem("qltt_users") || "[]");

      const rawJson = JSON.stringify({
        soldiers,
        evaluations: evals,
        daily,
        users,
      });

      setStats({
        soldiersCount: Array.isArray(soldiers) ? soldiers.length : 0,
        evaluationsCount: Array.isArray(evals) ? evals.length : 0,
        dailyRecordsCount: Object.keys(daily).length,
        usersCount: Array.isArray(users) ? users.length : 0,
        totalSizeBytes: new Blob([rawJson]).size,
      });
    } catch (err) {
      console.error("Lỗi tính toán dung lượng:", err);
    }
  };

  const formatSize = (bytes: number) => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  // 1. Xuất toàn bộ CSDL ra file JSON trên ổ cứng
  const handleExportDatabase = async () => {
    setIsLoading(true);
    setMessage(null);
    try {
      const soldiers = (await get("qltt_data_admin_soldiers")) || [];
      const evals = (await get("qltt_data_admin_evaluations")) || [];
      const daily = (await get("qltt_data_admin_daily")) || {};
      const partyEvals = (await get("qltt_data_admin_party_evals")) || [];
      const studyEvals = (await get("qltt_data_admin_study_evals")) || [];
      const officerEvals = (await get("qltt_data_admin_officer_evals")) || [];
      const qncnEvals = (await get("qltt_data_admin_qncn_evals")) || [];
      const hsqcsEvals = (await get("qltt_data_admin_hsqcs_evals")) || [];
      const partyProfileAdditions =
        (await get("qltt_data_admin_party_profile_additions")) || [];
      const users = JSON.parse(localStorage.getItem("qltt_users") || "[]");
      const unit1 = localStorage.getItem("app_unit_level_1") || "";
      const unit2 = localStorage.getItem("app_unit_level_2") || "";

      const fullBackupPayload = {
        app_name: "QuanLyQuanNhan_ToanDien",
        version: "2.0",
        exported_at: new Date().toISOString(),
        metadata: {
          app_unit_level_1: unit1,
          app_unit_level_2: unit2,
        },
        data: {
          soldiers,
          evaluations: evals,
          daily,
          partyEvals,
          studyEvals,
          officerEvals,
          qncnEvals,
          hsqcsEvals,
          partyProfileAdditions,
          users,
        },
      };

      const jsonStr = JSON.stringify(fullBackupPayload, null, 2);
      const blob = new Blob([jsonStr], {
        type: "application/json;charset=utf-8",
      });

      // Định dạng ngày giờ tên file
      const now = new Date();
      const dateStr = `${now.getFullYear()}_${String(now.getMonth() + 1).padStart(2, "0")}_${String(now.getDate()).padStart(2, "0")}_${String(now.getHours()).padStart(2, "0")}h${String(now.getMinutes()).padStart(2, "0")}`;
      const fileName = `CSDL_QuanLyQuanNhan_Backup_${dateStr}.json`;

      const downloadUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(downloadUrl);

      setMessage({
        type: "success",
        text: `Đã xuất cơ sở dữ liệu thành công ra file: "${fileName}". Bạn hãy lưu file này vào ổ D, ổ E hoặc USB để lưu trữ an toàn lâu dài!`,
      });
      loadStats();
    } catch (err: any) {
      console.error("Lỗi khi xuất CSDL:", err);
      setMessage({
        type: "error",
        text: "Có lỗi xảy ra trong quá trình xuất dữ liệu: " + err.message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  // 2. Nhập / Liên kết nạp CSDL từ file ngoài ổ cứng
  const handleImportDatabase = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        setIsLoading(true);
        const text = evt.target?.result as string;
        const payload = JSON.parse(text);

        if (!payload || (!payload.data && !payload.soldiers)) {
          alert(
            "Tệp dữ liệu không hợp lệ hoặc không đúng định dạng sao lưu của phần mềm!",
          );
          setIsLoading(false);
          return;
        }

        const data = payload.data || payload;
        const soldierCount = Array.isArray(data.soldiers)
          ? data.soldiers.length
          : 0;
        const userCount = Array.isArray(data.users) ? data.users.length : 0;

        const confirmMsg =
          `⚠️ XÁC NHẬN NẠP VÀ LIÊN KẾT CƠ SỞ DỮ LIỆU TỪ Ổ CỨNG:\n\n` +
          `- Tệp: ${file.name}\n` +
          `- Số lượng hồ sơ quân nhân: ${soldierCount}\n` +
          `- Số lượng tài khoản: ${userCount}\n` +
          `- Thời gian xuất: ${payload.exported_at ? new Date(payload.exported_at).toLocaleString("vi-VN") : "Không rõ"}\n\n` +
          `Dữ liệu hiện tại trong phần mềm sẽ được cập nhật đồng bộ với tệp này. Bạn có chắc chắn muốn tiến hành?`;

        if (!window.confirm(confirmMsg)) {
          setIsLoading(false);
          if (fileInputRef.current) fileInputRef.current.value = "";
          return;
        }

        // Ghi vào IndexedDB
        if (data.soldiers) await set("qltt_data_admin_soldiers", data.soldiers);
        if (data.evaluations)
          await set("qltt_data_admin_evaluations", data.evaluations);
        if (data.daily) await set("qltt_data_admin_daily", data.daily);
        if (data.partyEvals)
          await set("qltt_data_admin_party_evals", data.partyEvals);
        if (data.studyEvals)
          await set("qltt_data_admin_study_evals", data.studyEvals);
        if (data.officerEvals)
          await set("qltt_data_admin_officer_evals", data.officerEvals);
        if (data.qncnEvals)
          await set("qltt_data_admin_qncn_evals", data.qncnEvals);
        if (data.hsqcsEvals)
          await set("qltt_data_admin_hsqcs_evals", data.hsqcsEvals);
        if (data.partyProfileAdditions)
          await set(
            "qltt_data_admin_party_profile_additions",
            data.partyProfileAdditions,
          );

        // Ghi vào localStorage
        if (Array.isArray(data.users) && data.users.length > 0) {
          localStorage.setItem("qltt_users", JSON.stringify(data.users));
        }
        if (payload.metadata?.app_unit_level_1) {
          localStorage.setItem(
            "app_unit_level_1",
            payload.metadata.app_unit_level_1,
          );
        }
        if (payload.metadata?.app_unit_level_2) {
          localStorage.setItem(
            "app_unit_level_2",
            payload.metadata.app_unit_level_2,
          );
        }

        alert(
          "✅ NẠP DỮ LIỆU TỪ Ổ CỨNG THÀNH CÔNG!\nPhần mềm sẽ tự động tải lại để áp dụng dữ liệu mới.",
        );
        window.location.reload();
      } catch (err: any) {
        console.error("Lỗi nạp tệp CSDL:", err);
        alert("Lỗi nạp tệp cơ sở dữ liệu: " + err.message);
      } finally {
        setIsLoading(false);
        if (fileInputRef.current) fileInputRef.current.value = "";
      }
    };
    reader.readAsText(file);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[1100] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-300 font-sans">
      <div className="bg-zinc-900 border border-white/20 rounded-[2.5rem] w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col shadow-[0_20px_60px_rgba(0,0,0,0.6)]">
        {/* Header */}
        <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/5">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-yellow-400/20 border border-yellow-400/40 rounded-2xl text-yellow-400 shadow-[0_0_15px_rgba(250,204,21,0.2)]">
              <HardDrive size={24} />
            </div>
            <div>
              <h3 className="text-lg font-black text-yellow-400 uppercase tracking-tight">
                LIÊN KẾT & SAO LƯU DỮ LIỆU NGOÀI Ổ CỨNG
              </h3>
              <p className="text-xs font-bold text-gray-300 uppercase tracking-wider mt-0.5">
                Bảo vệ CSDL an toàn, giải phóng dung lượng máy tính
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 bg-white/10 hover:bg-white/20 border border-white/10 text-gray-400 hover:text-white rounded-full transition-all"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
          {/* Thông số dữ liệu hiện tại */}
          <div className="bg-white/10 border border-white/10 rounded-2xl p-5">
            <h4 className="text-xs font-black text-yellow-400 uppercase tracking-wider mb-4 flex items-center gap-2">
              <Database size={16} /> Thông số cơ sở dữ liệu hiện hành trong máy
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                <p className="text-[10px] text-gray-400 font-bold uppercase">
                  Hồ sơ quân nhân
                </p>
                <p className="text-lg font-black text-white mt-1">
                  {stats.soldiersCount}
                </p>
              </div>
              <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                <p className="text-[10px] text-gray-400 font-bold uppercase">
                  Bản đánh giá
                </p>
                <p className="text-lg font-black text-white mt-1">
                  {stats.evaluationsCount}
                </p>
              </div>
              <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                <p className="text-[10px] text-gray-400 font-bold uppercase">
                  Tài khoản
                </p>
                <p className="text-lg font-black text-white mt-1">
                  {stats.usersCount}
                </p>
              </div>
              <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                <p className="text-[10px] text-gray-400 font-bold uppercase">
                  Dung lượng ước tính
                </p>
                <p className="text-lg font-black text-yellow-400 mt-1">
                  {formatSize(stats.totalSizeBytes)}
                </p>
              </div>
            </div>
          </div>

          {/* Thông báo kết quả */}
          {message && (
            <div
              className={`p-4 rounded-2xl border text-xs font-bold leading-relaxed flex items-start gap-3 ${
                message.type === "success"
                  ? "bg-green-500/15 border-green-500/40 text-green-300"
                  : message.type === "error"
                    ? "bg-red-500/15 border-red-500/40 text-red-300"
                    : "bg-blue-500/15 border-blue-500/40 text-blue-300"
              }`}
            >
              {message.type === "success" ? (
                <CheckCircle2
                  size={18}
                  className="shrink-0 mt-0.5 text-green-400"
                />
              ) : (
                <AlertTriangle
                  size={18}
                  className="shrink-0 mt-0.5 text-red-400"
                />
              )}
              <span>{message.text}</span>
            </div>
          )}

          {/* 2 Chức năng chính */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Thẻ 1: Xuất CSDL ra ổ cứng */}
            <div className="bg-black/30 border border-white/10 hover:border-yellow-400/40 rounded-2xl p-5 flex flex-col justify-between transition-all group">
              <div>
                <div className="w-10 h-10 rounded-xl bg-yellow-400/20 text-yellow-400 flex items-center justify-center mb-3 border border-yellow-400/30">
                  <Download size={20} />
                </div>
                <h5 className="text-sm font-black text-white uppercase tracking-wider group-hover:text-yellow-400 transition-colors">
                  1. Đưa dữ liệu ra ổ cứng (Sao lưu)
                </h5>
                <p className="text-xs text-gray-400 font-bold mt-2 leading-relaxed">
                  Trích xuất toàn bộ hồ sơ, đánh giá, khen thưởng, kỷ luật và
                  tài khoản ra một tệp JSON an toàn lưu tại ổ đĩa máy tính (ổ D,
                  E hoặc USB) để bảo quản lâu năm mà không lo đầy máy.
                </p>
              </div>
              <button
                onClick={handleExportDatabase}
                disabled={isLoading}
                className="mt-5 w-full py-3 bg-yellow-400 hover:bg-yellow-500 text-black font-black text-xs uppercase tracking-wider rounded-xl transition shadow-lg active:scale-95 flex items-center justify-center gap-2"
              >
                <Download size={16} /> Xuất file CSDL ra ổ cứng
              </button>
            </div>

            {/* Thẻ 2: Nạp / Khôi phục từ ổ cứng */}
            <div className="bg-black/30 border border-white/10 hover:border-blue-400/40 rounded-2xl p-5 flex flex-col justify-between transition-all group">
              <div>
                <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center mb-3 border border-blue-500/30">
                  <Upload size={20} />
                </div>
                <h5 className="text-sm font-black text-white uppercase tracking-wider group-hover:text-blue-400 transition-colors">
                  2. Liên kết / Nạp dữ liệu từ ổ cứng
                </h5>
                <p className="text-xs text-gray-400 font-bold mt-2 leading-relaxed">
                  Chọn tệp CSDL đã lưu trước đó từ ổ cứng máy tính để nạp vào
                  phần mềm làm việc, hoặc chuyển đổi giữa dữ liệu các năm (2024,
                  2025, 2026...) một cách tiện lợi.
                </p>
              </div>
              <div>
                <input
                  type="file"
                  ref={fileInputRef}
                  accept=".json"
                  onChange={handleImportDatabase}
                  className="hidden"
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isLoading}
                  className="mt-5 w-full py-3 bg-blue-600/80 hover:bg-blue-600 text-white font-black text-xs uppercase tracking-wider rounded-xl transition shadow-lg active:scale-95 flex items-center justify-center gap-2"
                >
                  <Upload size={16} /> Chọn file CSDL từ máy tính
                </button>
              </div>
            </div>
          </div>

          {/* Lời khuyên vận hành */}
          <div className="p-4 bg-yellow-400/10 border border-yellow-400/20 rounded-2xl text-xs font-bold text-yellow-300 leading-relaxed flex items-start gap-3">
            <Shield size={18} className="shrink-0 mt-0.5 text-yellow-400" />
            <div>
              <p className="uppercase font-black text-yellow-400 mb-1">
                Kinh nghiệm vận hành nhiều năm:
              </p>
              <p className="text-gray-300">
                Khi sử dụng phần mềm qua nhiều năm, định kỳ cuối mỗi quý hoặc
                cuối năm, cán bộ nên dùng chức năng{" "}
                <strong className="text-yellow-400">
                  "Xuất file CSDL ra ổ cứng"
                </strong>{" "}
                để lưu một bản sao sang ổ D:\ hoặc ổ mạng đơn vị. Việc này giúp
                dữ liệu vĩnh viễn không bị mất khi cài lại Windows và giúp phần
                mềm luôn nhẹ, phản hồi tức thì.
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-white/10 bg-white/5 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2.5 bg-white/10 hover:bg-white/20 text-white text-xs font-black uppercase tracking-wider rounded-xl transition"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};
