import React, { useState } from "react";
import {
  X,
  User,
  Shield,
  Briefcase,
  Users,
  MoreHorizontal,
  Heart,
  Award,
  GraduationCap,
  MapPin,
  Printer,
  Paperclip,
  Download,
  FileText,
} from "lucide-react";
import { Soldier } from "../types";
import { createPortal } from "react-dom";

interface Props {
  soldier: Soldier;
  onClose: () => void;
}

export const SoldierDetailModal = ({ soldier, onClose }: Props) => {
  const [previewAttachment, setPreviewAttachment] = useState<{
    url: string;
    name?: string;
    type?: string;
  } | null>(null);

  if (!soldier) return null;
  const handlePrint = () => {
    window.print();
  };

  return createPortal(
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/40 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="bg-white/10 backdrop-blur-2xl border border-white/20 w-full max-w-6xl h-[95vh] rounded-[3rem] shadow-[0_8px_32px_0_rgba(0,0,0,0.6)] flex flex-col overflow-hidden animate-in zoom-in-95 font-sans">
        {/* HEADER */}
        <div className="px-8 py-5 bg-gradient-to-r from-yellow-400/15 via-white/5 to-transparent flex items-center justify-between border-b border-white/10 shrink-0">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-white/10 rounded-full flex items-center justify-center text-yellow-400 font-black shadow-inner border border-yellow-400/50 text-xl backdrop-blur-sm">
              {soldier.fullname_birth?.charAt(0) || "U"}
            </div>
            <div>
              <h3 className="text-2xl font-black uppercase tracking-widest leading-none text-yellow-400 drop-shadow-md">
                {soldier.fullname_birth}
              </h3>
              <p className="text-sm text-white font-bold uppercase mt-1 opacity-90">
                {soldier.rank} -{" "}
                <span className="text-yellow-500/80">{soldier.unit}</span>
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={handlePrint}
              className="p-3 bg-blue-500/20 hover:bg-blue-500/40 border border-blue-500/50 rounded-full transition text-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.2)]"
              title="In hồ sơ"
            >
              <Printer size={20} />
            </button>
            <button
              onClick={onClose}
              className="p-3 bg-red-500/20 hover:bg-red-500/40 border border-red-500/50 rounded-full transition text-red-400 shadow-[0_0_15px_rgba(239,68,68,0.2)]"
            >
              <X size={24} />
            </button>
          </div>
        </div>
        {/* BODY */}
        <div className="flex-1 overflow-y-auto p-8 bg-transparent custom-scrollbar">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* CỘT TRÁI */}
            <div className="space-y-6">
              <div className="w-full aspect-[3/4] bg-black/30 rounded-[2.5rem] overflow-hidden shadow-inner border border-white/20 relative">
                {soldier.photo ? (
                  <img
                    src={soldier.photo}
                    className="w-full h-full object-cover"
                    alt="Avatar"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-white">
                    <User size={64} />
                    <span className="text-xs font-bold uppercase mt-2">
                      Chưa có ảnh
                    </span>
                  </div>
                )}
                {soldier.isDemobilized && (
                  <div className="absolute top-4 right-4 bg-red-600 text-white px-4 py-1 rounded-full text-[10px] font-black uppercase shadow-lg border border-red-400/50 backdrop-blur-md">
                    Đã xuất ngũ
                  </div>
                )}
              </div>

              <div className="bg-white/5 p-6 rounded-[2rem] shadow-inner border border-white/10 space-y-4">
                <InfoRow label="Số hiệu quân nhân" value={soldier.service_id} />
                <InfoRow label="Đơn vị" value={soldier.unit} highlight />
                <InfoRow label="Đối tượng" value={soldier.che_do} />
                <InfoRow label="Cấp bậc" value={soldier.rank} />
                <InfoRow label="Chức vụ" value={soldier.position} />
              </div>
            </div>

            {/* CỘT PHẢI */}
            <div className="lg:col-span-3 space-y-8">
              <DetailSection
                title="I. THÔNG TIN CÁ NHÂN – QUÂN SỰ"
                icon={<User size={18} />}
              >
                <div className="grid grid-cols-3 gap-x-8 gap-y-6">
                  <InfoRow
                    label="Số CCCD"
                    value={soldier.citizen_id}
                    highlight
                  />
                  <InfoRow
                    label="Ngày cấp CCCD"
                    value={soldier.citizen_id_date}
                  />
                  <InfoRow
                    label="Nơi cấp CCCD"
                    value={soldier.citizen_id_place}
                  />
                  <InfoRow
                    label="Hạn sử dụng CCCD"
                    value={soldier.citizen_id_expiry}
                  />

                  <InfoRow
                    label="Họ tên khai sinh"
                    value={soldier.fullname_birth}
                    highlight
                  />
                  <InfoRow
                    label="Họ tên thường dùng"
                    value={soldier.fullname_used || soldier.fullname_birth}
                  />
                  <InfoRow label="Ngày sinh" value={soldier.dob} />
                  <InfoRow label="Giới tính" value={soldier.gender} />

                  <InfoRow
                    label="Tháng năm vào quân đội"
                    value={soldier.enlist_date}
                    highlight
                  />
                  <InfoRow label="Diện quản lý" value={soldier.dien_quan_ly} />
                  <InfoRow
                    label="Số CM SQ/QNCN/CNVCQP/HSQBS"
                    value={soldier.service_id}
                    highlight
                  />

                  <InfoRow label="Dân tộc" value={soldier.ethnicity} />
                  <InfoRow label="Tôn giáo" value={soldier.religion} />
                  <InfoRow label="Quê quán" value={soldier.native_place} />
                  <InfoRow
                    label="Nhóm máu"
                    value={soldier.blood_group}
                    highlight
                  />

                  <InfoRow label="Diện bố trí" value={soldier.dien_bo_tri} />
                  <InfoRow label="Chức danh" value={soldier.position} />
                  <InfoRow label="Cấp bậc" value={soldier.rank} />
                  <InfoRow
                    label="Tháng năm ra khỏi quân đội"
                    value={soldier.discharge_date}
                  />

                  <InfoRow
                    label="Nơi đăng ký khai sinh"
                    value={soldier.birth_place}
                  />
                  <InfoRow
                    label="Nơi đăng ký khai sinh chi tiết"
                    value={soldier.birth_place_detail}
                  />
                </div>
              </DetailSection>

              <DetailSection
                title="II. QUÁ TRÌNH CÔNG TÁC – CHẾ ĐỘ"
                icon={<Briefcase size={18} />}
              >
                <div className="grid grid-cols-3 gap-x-8 gap-y-6">
                  <InfoRow label="Ngày nhập ngũ" value={soldier.enlist_date} />
                  <InfoRow
                    label="Ngày xuất ngũ"
                    value={soldier.discharge_date}
                  />
                  <InfoRow label="Ngày tái ngũ" value={soldier.reenlist_date} />
                  <InfoRow
                    label="Ngày chuyển QNCN"
                    value={soldier.to_qncn_date}
                  />
                  <InfoRow
                    label="Ngày chuyển CNV"
                    value={soldier.to_cnv_date}
                  />
                  <InfoRow label="Nhóm lương" value={soldier.salary_group} />
                  <InfoRow
                    label="Ngạch / Bậc lương"
                    value={soldier.salary_grade}
                  />
                  <InfoRow
                    label="CHUYÊN NGÀNH"
                    value={soldier.cnqs}
                    highlight
                  />
                  <InfoRow label="Bậc kỹ thuật" value={soldier.tech_level} />
                </div>
              </DetailSection>

              <DetailSection
                title="III. CHÍNH TRỊ – ĐOÀN THỂ"
                icon={<Shield size={18} />}
              >
                <div className="grid grid-cols-3 gap-x-8 gap-y-6">
                  <InfoRow
                    label="Ngày vào Đoàn"
                    value={soldier.youth_union_date}
                  />
                  <InfoRow label="Ngày vào Đảng" value={soldier.party_date} />
                  <InfoRow
                    label="Ngày chính thức"
                    value={soldier.party_official_date}
                  />

                  <InfoRow
                    label="Số thẻ Đảng viên"
                    value={(soldier as any).party_card_number}
                    highlight
                  />
                  <InfoRow
                    label="Chức vụ Đảng"
                    value={(soldier as any).party_position}
                  />
                  <InfoRow
                    label="Sinh hoạt tại"
                    value={(soldier as any).party_activity_place}
                  />

                  <InfoRow
                    label="Thành phần gia đình"
                    value={soldier.family_background}
                  />
                  <InfoRow
                    label="Thành phần bản thân"
                    value={soldier.personal_background}
                  />
                </div>

                {/* Quá trình sinh hoạt, công tác thường niên */}
                <div className="mt-8 border-t border-white/10 pt-6">
                  <h5 className="text-xs font-black text-yellow-400 uppercase tracking-wider mb-3">
                    Quá trình sinh hoạt chi bộ / công tác thường niên
                  </h5>
                  <div className="overflow-x-auto bg-zinc-800/50 border border-white/10 rounded-xl">
                    <table className="w-full text-left text-xs min-w-[500px]">
                      <thead className="bg-white/10 border-b border-white/10 text-white font-bold uppercase">
                        <tr>
                          <th className="px-4 py-2 w-20">Năm</th>
                          <th className="px-4 py-2">
                            Chi bộ / Đơn vị sinh hoạt
                          </th>
                          <th className="px-4 py-2">
                            Chức vụ (Đảng / Chính quyền)
                          </th>
                          <th className="px-4 py-2">Ghi chú</th>
                          <th className="px-4 py-2 text-center">Minh chứng</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/10 text-white font-medium">
                        {(soldier as any).party_history &&
                        (soldier as any).party_history.length > 0 ? (
                          (soldier as any).party_history.map((h: any) => (
                            <tr
                              key={h.id}
                              className="hover:bg-white/5 transition-colors"
                            >
                              <td className="px-4 py-2 font-bold text-yellow-400">
                                {h.year}
                              </td>
                              <td className="px-4 py-2">{h.branch || "---"}</td>
                              <td className="px-4 py-2">
                                {h.position || "---"}
                              </td>
                              <td className="px-4 py-2 truncate max-w-xs">
                                {h.note || "---"}
                              </td>
                              <td className="px-4 py-2 text-center">
                                {h.file_attachment ? (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setPreviewAttachment({
                                        url: h.file_attachment,
                                        name: h.file_name,
                                        type: h.file_type,
                                      })
                                    }
                                    className="inline-flex items-center gap-1 px-2.5 py-1 bg-yellow-400/20 hover:bg-yellow-400/30 text-yellow-400 border border-yellow-400/30 rounded-lg text-[10px] font-bold transition"
                                    title={h.file_name || "Xem minh chứng"}
                                  >
                                    <Paperclip size={12} />
                                    <span>
                                      {h.file_type === "pdf" ? "PDF" : "Ảnh"}
                                    </span>
                                  </button>
                                ) : (
                                  <span className="text-white text-[10px]">
                                    ---
                                  </span>
                                )}
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td
                              colSpan={5}
                              className="px-4 py-4 text-center text-white italic"
                            >
                              Chưa có thông tin sinh hoạt thường niên.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </DetailSection>

              <DetailSection
                title="IV. NHÂN THÂN – VĂN HÓA"
                icon={<Heart size={18} />}
              >
                <div className="grid grid-cols-3 gap-x-8 gap-y-6">
                  <InfoRow label="Dân tộc" value={soldier.ethnicity} />
                  <InfoRow label="Tôn giáo" value={soldier.religion} />
                  <InfoRow
                    label="Trình độ văn hóa"
                    value={soldier.edu_general || soldier.education}
                  />
                  <InfoRow label="Ngoại ngữ" value={soldier.language} />
                  <InfoRow label="Tình trạng sức khỏe" value={soldier.health} />
                  <InfoRow label="Hạng thương tật" value={soldier.disability} />
                </div>
              </DetailSection>

              <DetailSection
                title="V. KHEN THƯỞNG – KỶ LUẬT"
                icon={<Award size={18} />}
              >
                <div className="space-y-6">
                  <div>
                    <h5 className="text-xs font-black text-yellow-400 uppercase tracking-wider mb-2">
                      I. KHEN THƯỞNG
                    </h5>
                    <div className="overflow-x-auto bg-zinc-800/50 border border-white/10 rounded-xl">
                      <table className="w-full text-left text-xs min-w-[500px]">
                        <thead className="bg-white/5 border-b border-white/10 text-white font-bold uppercase">
                          <tr>
                            <th className="px-4 py-2">Năm</th>
                            <th className="px-4 py-2">Số quyết định</th>
                            <th className="px-4 py-2">Hình thức CQ</th>
                            <th className="px-4 py-2">Cấp CQ</th>
                            <th className="px-4 py-2">Hình thức Đảng</th>
                            <th className="px-4 py-2">Cấp Đảng</th>
                            <th className="px-4 py-2">Nội dung</th>
                            <th className="px-4 py-2 text-center">
                              Minh chứng
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10 text-white font-medium">
                          {soldier.reward_history &&
                          soldier.reward_history.length > 0 ? (
                            soldier.reward_history.map((r: any) => (
                              <tr
                                key={r.id}
                                className="hover:bg-white/5 transition-colors"
                              >
                                <td className="px-4 py-2 font-bold text-yellow-400">
                                  {r.year}
                                </td>
                                <td className="px-4 py-2 text-yellow-400 font-bold">
                                  {r.decision_number || "---"}
                                </td>
                                <td className="px-4 py-2">
                                  {r.type_cq || "---"}
                                </td>
                                <td className="px-4 py-2">
                                  {r.level_cq || "---"}
                                </td>
                                <td className="px-4 py-2">
                                  {r.type_party || "---"}
                                </td>
                                <td className="px-4 py-2">
                                  {r.level_party || "---"}
                                </td>
                                <td className="px-4 py-2 break-words max-w-xs">
                                  {r.content || "---"}
                                </td>
                                <td className="px-4 py-2 text-center">
                                  {r.file_attachment ? (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setPreviewAttachment({
                                          url: r.file_attachment,
                                          name: r.file_name,
                                          type: r.file_type,
                                        })
                                      }
                                      className="inline-flex items-center gap-1 px-2.5 py-1 bg-yellow-400/20 hover:bg-yellow-400/30 text-yellow-400 border border-yellow-400/30 rounded-lg text-[10px] font-bold transition"
                                      title={r.file_name || "Xem minh chứng"}
                                    >
                                      <Paperclip size={12} />
                                      <span>
                                        {r.file_type === "pdf" ? "PDF" : "Ảnh"}
                                      </span>
                                    </button>
                                  ) : (
                                    <span className="text-white text-[10px]">
                                      ---
                                    </span>
                                  )}
                                </td>
                              </tr>
                            ))
                          ) : (
                            <tr>
                              <td
                                colSpan={8}
                                className="px-4 py-4 text-center text-white italic"
                              >
                                Chưa có thông tin khen thưởng thường niên.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div>
                    <h5 className="text-xs font-black text-red-400 uppercase tracking-wider mb-2">
                      II. KỶ LUẬT
                    </h5>
                    <div className="overflow-x-auto bg-zinc-800/50 border border-white/10 rounded-xl">
                      <table className="w-full text-left text-xs min-w-[700px]">
                        <thead className="bg-white/5 border-b border-white/10 text-white font-bold uppercase">
                          <tr>
                            <th className="px-4 py-2">Năm</th>
                            <th className="px-4 py-2">Số quyết định</th>
                            <th className="px-4 py-2">Hình thức CQ</th>
                            <th className="px-4 py-2">Cấp CQ</th>
                            <th className="px-4 py-2">Hình thức Đảng</th>
                            <th className="px-4 py-2">Cấp Đảng</th>
                            <th className="px-4 py-2">Nội dung vi phạm</th>
                            <th className="px-4 py-2">Ghi chú</th>
                            <th className="px-4 py-2 text-center">
                              Minh chứng
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10 text-white font-medium">
                          {soldier.discipline_history &&
                          soldier.discipline_history.length > 0 ? (
                            soldier.discipline_history.map((r: any) => (
                              <tr
                                key={r.id}
                                className="hover:bg-white/5 transition-colors"
                              >
                                <td className="px-4 py-2 font-bold text-red-400">
                                  {r.year}
                                </td>
                                <td className="px-4 py-2 text-red-400 font-bold">
                                  {r.decision_number || "---"}
                                </td>
                                <td className="px-4 py-2">
                                  {r.type_cq || "---"}
                                </td>
                                <td className="px-4 py-2">
                                  {r.level_cq || "---"}
                                </td>
                                <td className="px-4 py-2">
                                  {r.type_party || "---"}
                                </td>
                                <td className="px-4 py-2">
                                  {r.level_party || "---"}
                                </td>
                                <td className="px-4 py-2 break-words max-w-xs">
                                  {r.violation_content || "---"}
                                </td>
                                <td className="px-4 py-2 break-words max-w-xs">
                                  {r.note || "---"}
                                </td>
                                <td className="px-4 py-2 text-center">
                                  {r.file_attachment ? (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setPreviewAttachment({
                                          url: r.file_attachment,
                                          name: r.file_name,
                                          type: r.file_type,
                                        })
                                      }
                                      className="inline-flex items-center gap-1 px-2.5 py-1 bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/30 rounded-lg text-[10px] font-bold transition"
                                      title={r.file_name || "Xem minh chứng"}
                                    >
                                      <Paperclip size={12} />
                                      <span>
                                        {r.file_type === "pdf" ? "PDF" : "Ảnh"}
                                      </span>
                                    </button>
                                  ) : (
                                    <span className="text-white text-[10px]">
                                      ---
                                    </span>
                                  )}
                                </td>
                              </tr>
                            ))
                          ) : (
                            <tr>
                              <td
                                colSpan={9}
                                className="px-4 py-4 text-center text-white italic"
                              >
                                Chưa có thông tin kỷ luật thường niên.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </DetailSection>

              <DetailSection
                title="VI. ĐÀO TẠO – HỌC VẤN"
                icon={<GraduationCap size={18} />}
              >
                <div className="overflow-x-auto bg-zinc-800/50 border border-white/10 rounded-xl">
                  <table className="w-full text-left text-xs min-w-[500px]">
                    <thead className="bg-white/5 border-b border-white/10 text-white font-bold uppercase">
                      <tr>
                        <th className="px-4 py-2">Tên trường</th>
                        <th className="px-4 py-2">Cấp học</th>
                        <th className="px-4 py-2">Ngành học</th>
                        <th className="px-4 py-2">Thời gian học</th>
                        <th className="px-4 py-2 text-center">Minh chứng</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10 text-white font-medium">
                      {soldier.training_history &&
                      soldier.training_history.length > 0 ? (
                        soldier.training_history.map((t: any) => (
                          <tr
                            key={t.id}
                            className="hover:bg-white/5 transition-colors"
                          >
                            <td className="px-4 py-2 font-bold">
                              {t.school_name || "---"}
                            </td>
                            <td className="px-4 py-2">
                              {t.degree_level || "---"}
                            </td>
                            <td className="px-4 py-2">{t.major || "---"}</td>
                            <td className="px-4 py-2">{t.duration || "---"}</td>
                            <td className="px-4 py-2 text-center">
                              {t.file_attachment ? (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setPreviewAttachment({
                                      url: t.file_attachment,
                                      name: t.file_name,
                                      type: t.file_type,
                                    })
                                  }
                                  className="inline-flex items-center gap-1 px-2.5 py-1 bg-yellow-400/20 hover:bg-yellow-400/30 text-yellow-400 border border-yellow-400/30 rounded-lg text-[10px] font-bold transition"
                                  title={t.file_name || "Xem minh chứng"}
                                >
                                  <Paperclip size={12} />
                                  <span>
                                    {t.file_type === "pdf" ? "PDF" : "Ảnh"}
                                  </span>
                                </button>
                              ) : (
                                <span className="text-white text-[10px]">
                                  ---
                                </span>
                              )}
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td
                            colSpan={5}
                            className="px-4 py-4 text-center text-white italic"
                          >
                            Chưa có thông tin đào tạo thường niên.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </DetailSection>

              <DetailSection
                title="VII. QUÊ QUÁN – CƯ TRÚ"
                icon={<MapPin size={18} />}
              >
                <div className="grid grid-cols-2 gap-x-8 gap-y-6">
                  <InfoRow label="Nguyên quán" value={soldier.native_place} />
                  <InfoRow label="Sinh quán" value={soldier.birth_place} />
                  <InfoRow label="Trú quán" value={soldier.residence} />
                  <InfoRow
                    label="Liên hệ khẩn cấp"
                    value={soldier.emergency_contact}
                    highlight
                  />
                </div>
              </DetailSection>

              <DetailSection title="VIII. GIA ĐÌNH" icon={<Users size={18} />}>
                <div className="grid grid-cols-2 gap-x-8 gap-y-6">
                  <InfoRow label="Họ tên Cha" value={soldier.father_name} />
                  <InfoRow label="Họ tên Mẹ" value={soldier.mother_name} />
                  <InfoRow
                    label="Họ tên Vợ/Chồng"
                    value={soldier.spouse_name}
                  />
                  <InfoRow
                    label="Họ và tên con"
                    value={soldier.children_count}
                  />
                </div>
              </DetailSection>

              <div className="bg-yellow-400/10 p-8 rounded-[2rem] border border-yellow-400/30 shadow-inner">
                <h4 className="font-black text-yellow-400 uppercase text-sm tracking-widest mb-4 flex items-center gap-2 drop-shadow-md">
                  <MoreHorizontal size={18} /> IX. GHI CHÚ KHÁC
                </h4>
                <p className="text-sm font-medium text-white whitespace-pre-line leading-relaxed">
                  {soldier.note || "Không có ghi chú."}
                </p>
              </div>
            </div>
          </div>
        </div>
        {/* MODAL XEM TRƯỚC TÀI LIỆU MINH CHỨNG (ẢNH HOẶC FILE PDF) */}
        {previewAttachment && (
          <div className="fixed inset-0 z-[300] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="bg-white/10 backdrop-blur-2xl border border-white/20 rounded-3xl w-full max-w-4xl max-h-[92vh] overflow-hidden flex flex-col shadow-[0_8px_32px_0_rgba(0,0,0,0.6)]">
              <div className="p-4 border-b border-white/10 flex justify-between items-center bg-white/5">
                <div className="flex items-center gap-2">
                  <FileText className="text-yellow-400" size={18} />
                  <span className="text-sm font-black text-yellow-400 uppercase tracking-wider truncate max-w-md">
                    {previewAttachment.name || "Tệp minh chứng đính kèm"}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={previewAttachment.url}
                    download={previewAttachment.name || "minh_chung"}
                    className="p-2 bg-yellow-400/20 hover:bg-yellow-400/30 text-yellow-400 rounded-xl transition text-xs font-bold flex items-center gap-1.5"
                    title="Tải tệp về máy"
                  >
                    <Download size={16} /> Tải về
                  </a>
                  <button
                    onClick={() => setPreviewAttachment(null)}
                    className="p-2 bg-white/10 hover:bg-white/20 text-white rounded-xl transition"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>
              <div className="flex-1 overflow-auto p-4 flex items-center justify-center bg-zinc-800/50 custom-scrollbar">
                {previewAttachment.type === "pdf" ||
                previewAttachment.url.startsWith("data:application/pdf") ? (
                  <iframe
                    src={previewAttachment.url}
                    className="w-full h-[75vh] rounded-xl border border-white/10"
                    title="Xem PDF"
                  />
                ) : (
                  <img
                    src={previewAttachment.url}
                    alt="Minh chứng"
                    className="max-h-[75vh] max-w-full object-contain rounded-xl shadow-2xl border border-white/10"
                  />
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
};

const InfoRow = ({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value?: string;
  highlight?: boolean;
}) => (
  <div className="border-b border-white/10 last:border-0 pb-2">
    <p className="text-[10px] text-white/50 font-bold uppercase tracking-wider mb-1">
      {label}
    </p>
    <p
      className={`text-sm font-extrabold break-words ${highlight ? "text-yellow-400" : "text-white"}`}
    >
      {value && value.trim() !== "" ? value : "---"}
    </p>
  </div>
);

const DetailSection = ({ title, icon, children }: any) => (
  <div className="bg-white/5 backdrop-blur-md p-8 rounded-[2rem] border border-white/10 shadow-lg">
    <div className="flex items-center gap-3 mb-8 pb-3 border-b border-white/10">
      <div className="p-2 bg-yellow-400/10 rounded-xl text-yellow-400 border border-yellow-400/30">
        {icon}
      </div>
      <h4 className="font-black text-sm uppercase text-yellow-400 tracking-widest">
        {title}
      </h4>
    </div>
    {children}
  </div>
);
