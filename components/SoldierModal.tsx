import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  X,
  Camera,
  Save,
  User,
  Shield,
  Briefcase,
  Users,
  MoreHorizontal,
  Heart,
  Award,
  GraduationCap,
  MapPin,
  Calendar,
  ChevronDown,
  Paperclip,
  Eye,
  Trash2,
  FileText,
  Download,
  ShieldAlert,
  ChevronRight,
} from "lucide-react";
import { SoldierCategory } from "../types";
import { UnitTreeSelect } from "./UnitTreeSelect";

const SUGGESTIONS_CHUYEN_NGANH = [
  "Chính trị",
  "Quân sự",
  "Hậu cần",
  "Kỹ thuật",
];

export const SoldierModal = ({
  soldier,
  onClose,
  onSave,
  availableUnits = [],
  unitTree = [],
}: any) => {
  const lastSavedUnit = localStorage.getItem("last_saved_unit") || "";

  const [formData, setFormData] = useState<any>(() => {
    const base = soldier || {};
    const birthName = base.fullname_birth || "";
    const usedName = base.fullname_used || birthName;
    const edu = base.edu_general || base.education || "";
    return {
      unit: lastSavedUnit,
      che_do: SoldierCategory.SY_QUAN,
      service_id: "",
      id_card_num: "",
      citizen_id: "",
      health_ins_num: "",
      dob: "",
      rank: "Binh nhì",
      rank_date: "",
      id_card_date: "",
      health_class: "Loại 1",
      position: "",
      position_date: "",
      cnqs: "Quân sự",
      tech_level: "",
      enlist_date: "",
      discharge_date: "",
      reenlist_date: "",
      to_qncn_date: "",
      to_cnv_date: "",
      salary_group: "",
      salary_grade: "",
      youth_union_date: "",
      youth_union_position: "",
      youth_union_place: "",
      party_date: "",
      party_official_date: "",
      party_position: "",
      party_card_number: "",
      party_activity_place: "",
      party_card_not_issued: false,
      party_badge: "",
      party_reward_discipline: "",
      family_background: "",
      personal_background: "",
      ethnicity: "Kinh",
      religion: "Không",
      language: "",
      health: "",
      disability: "",
      reward: "",
      discipline: "",
      school_name: "",
      school_level: "",
      school_major: "",
      school_time: "",
      native_place: "",
      birth_place: "",
      residence: "",
      emergency_contact: "",
      father_name: "",
      mother_name: "",
      spouse_name: "",
      children_count: "",
      note: "",
      photo: "",
      gender: "Nam",
      edu_professional: "",
      edu_political: "",

      citizen_id_date: "",
      citizen_id_place: "",
      citizen_id_expiry: "",
      dien_quan_ly: "Quân lực quản lý",
      dien_bo_tri: "Chỉ huy",
      blood_group: "A",
      birth_place_detail: "",
      ...base,
      fullname_birth: birthName,
      fullname_used: usedName,
      edu_general: edu,
      education: edu,
      reward_history: base?.reward_history || [],
      discipline_history: base?.discipline_history || [],
      training_history: base?.training_history || [],
      party_history: base?.party_history || [],
    };
  });

  const [hasServiceId, setHasServiceId] = useState(() => !!formData.service_id);

  // States cho các sub-modal Thêm mới
  const [showAddReward, setShowAddReward] = useState(false);
  const [newReward, setNewReward] = useState<any>({
    year: new Date().getFullYear(),
    decision_number: "",
    type_cq: "",
    level_cq: "",
    type_party: "",
    level_party: "",
    content: "",
    file_attachment: "",
    file_name: "",
    file_type: "",
  });

  const [showAddDiscipline, setShowAddDiscipline] = useState(false);
  const [newDiscipline, setNewDiscipline] = useState<any>({
    year: new Date().getFullYear(),
    decision_number: "",
    type_cq: "",
    level_cq: "",
    type_party: "",
    level_party: "",
    violation_content: "",
    note: "",
    file_attachment: "",
    file_name: "",
    file_type: "",
  });

  const [showAddTraining, setShowAddTraining] = useState(false);
  const [newTraining, setNewTraining] = useState<any>({
    school_name: "",
    degree_level: "",
    major: "",
    duration: "",
    file_attachment: "",
    file_name: "",
    file_type: "",
  });

  const [showAddInfo, setShowAddInfo] = useState(false);
  const [newInfo, setNewInfo] = useState<any>({
    content: "",
    file_attachment: "",
    file_name: "",
    file_type: "",
  });

  const [showAddPartyHistory, setShowAddPartyHistory] = useState(false);
  const [newPartyHistory, setNewPartyHistory] = useState<any>({
    year: new Date().getFullYear(),
    branch: "",
    position: "",
    note: "",
    file_attachment: "",
    file_name: "",
    file_type: "",
  });

  // State xem trước tài liệu đính kèm (Ảnh hoặc PDF)
  const [previewAttachment, setPreviewAttachment] = useState<{
    url: string;
    name?: string;
    type?: string;
  } | null>(null);

  const flatUnits = useMemo(() => {
    const source = unitTree?.length ? unitTree : availableUnits;
    if (!source?.length) return [];

    if (typeof source[0] === "string") {
      return (source as string[]).map((name, i) => ({
        id: `flat-${i}`,
        name,
        depth: 0,
        hasChildren: false,
        ancestors: [] as string[],
      }));
    }

    const units = (source as any[]).filter((u) => u && u.isActive !== false);
    const byParent = new Map<string | null, any[]>();
    units.forEach((u) => {
      const key = u.parentId ?? null;
      if (!byParent.has(key)) byParent.set(key, []);
      byParent.get(key)!.push(u);
    });

    const result: any[] = [];
    const walk = (
      parentId: string | null,
      depth: number,
      ancestors: string[],
      visited: Set<string>,
    ) => {
      (byParent.get(parentId) || []).forEach((u) => {
        if (visited.has(u.id)) return; // chống vòng lặp
        visited.add(u.id);
        const hasChildren = (byParent.get(u.id) || []).length > 0;
        result.push({ id: u.id, name: u.name, depth, hasChildren, ancestors });
        walk(u.id, depth + 1, [...ancestors, u.id], visited);
      });
    };
    walk(null, 0, [], new Set());
    return result;
  }, [unitTree, availableUnits]);

  const handleAttachmentChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    target: "reward" | "discipline" | "party" | "training",
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 15 * 1024 * 1024) {
      alert("Tệp quá lớn (>15MB)! Vui lòng chọn tệp nhỏ hơn.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (evt) => {
      const base64 = evt.target?.result as string;
      const isPdf =
        file.type === "application/pdf" ||
        file.name.toLowerCase().endsWith(".pdf");
      const fileType = isPdf ? "pdf" : "image";

      if (target === "reward") {
        setNewReward((prev: any) => ({
          ...prev,
          file_attachment: base64,
          file_name: file.name,
          file_type: fileType,
        }));
      } else if (target === "discipline") {
        setNewDiscipline((prev: any) => ({
          ...prev,
          file_attachment: base64,
          file_name: file.name,
          file_type: fileType,
        }));
      } else if (target === "party") {
        setNewPartyHistory((prev: any) => ({
          ...prev,
          file_attachment: base64,
          file_name: file.name,
          file_type: fileType,
        }));
      } else if (target === "training") {
        setNewTraining((prev: any) => ({
          ...prev,
          file_attachment: base64,
          file_name: file.name,
          file_type: fileType,
        }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleInfoAttachmentChange = (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setNewInfo((prev: any) => ({
        ...prev,
        file_attachment: reader.result as string,
        file_name: file.name,
        file_type: file.type,
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleAddInfo = (e: React.FormEvent) => {
    e.preventDefault();
    const id = Date.now().toString();
    setFormData((prev: any) => ({
      ...prev,
      additional_info: [...(prev.additional_info || []), { ...newInfo, id }],
    }));
    setShowAddInfo(false);
    setNewInfo({
      content: "",
      file_attachment: "",
      file_name: "",
      file_type: "",
    });
  };

  const handleDeleteInfo = (id: string) => {
    setFormData((prev: any) => ({
      ...prev,
      additional_info: (prev.additional_info || []).filter(
        (t: any) => t.id !== id,
      ),
    }));
  };

  const handleAddReward = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReward.year) {
      alert("Vui lòng nhập Năm!");
      return;
    }
    const id = Date.now().toString();
    setFormData((prev: any) => ({
      ...prev,
      reward_history: [...(prev.reward_history || []), { ...newReward, id }],
    }));
    setShowAddReward(false);
    setNewReward({
      year: new Date().getFullYear(),
      decision_number: "",
      type_cq: "",
      level_cq: "",
      type_party: "",
      level_party: "",
      content: "",
      file_attachment: "",
      file_name: "",
      file_type: "",
    });
  };

  const handleDeleteReward = (id: string) => {
    setFormData((prev: any) => ({
      ...prev,
      reward_history: (prev.reward_history || []).filter(
        (r: any) => r.id !== id,
      ),
    }));
  };

  const handleAddDiscipline = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDiscipline.year) {
      alert("Vui lòng nhập Năm!");
      return;
    }
    const id = Date.now().toString();
    setFormData((prev: any) => ({
      ...prev,
      discipline_history: [
        ...(prev.discipline_history || []),
        { ...newDiscipline, id },
      ],
    }));
    setShowAddDiscipline(false);
    setNewDiscipline({
      year: new Date().getFullYear(),
      decision_number: "",
      type_cq: "",
      level_cq: "",
      type_party: "",
      level_party: "",
      violation_content: "",
      note: "",
      file_attachment: "",
      file_name: "",
      file_type: "",
    });
  };

  const handleDeleteDiscipline = (id: string) => {
    setFormData((prev: any) => ({
      ...prev,
      discipline_history: (prev.discipline_history || []).filter(
        (r: any) => r.id !== id,
      ),
    }));
  };

  const handleAddTraining = (e: React.FormEvent) => {
    e.preventDefault();
    const id = Date.now().toString();
    setFormData((prev: any) => ({
      ...prev,
      training_history: [
        ...(prev.training_history || []),
        { ...newTraining, id },
      ],
    }));
    setShowAddTraining(false);
    setNewTraining({
      school_name: "",
      degree_level: "",
      major: "",
      duration: "",
      file_attachment: "",
      file_name: "",
      file_type: "",
    });
  };

  const handleDeleteTraining = (id: string) => {
    setFormData((prev: any) => ({
      ...prev,
      training_history: (prev.training_history || []).filter(
        (t: any) => t.id !== id,
      ),
    }));
  };

  const handleAddPartyHistory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPartyHistory.year) {
      alert("Vui lòng nhập Năm!");
      return;
    }
    const id = Date.now().toString();
    setFormData((prev: any) => ({
      ...prev,
      party_history: [
        ...(prev.party_history || []),
        { ...newPartyHistory, id },
      ],
    }));
    setShowAddPartyHistory(false);
    setNewPartyHistory({
      year: new Date().getFullYear(),
      branch: "",
      position: "",
      note: "",
      file_attachment: "",
      file_name: "",
      file_type: "",
    });
  };

  const handleDeletePartyHistory = (id: string) => {
    setFormData((prev: any) => ({
      ...prev,
      party_history: (prev.party_history || []).filter((h: any) => h.id !== id),
    }));
  };

  const handleFileChange = (e: any) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () =>
        setFormData({ ...formData, photo: reader.result });
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.unit) {
      localStorage.setItem("last_saved_unit", formData.unit);
    }
    const finalFullnameUsed =
      formData.fullname_used?.trim() || formData.fullname_birth?.trim();
    const finalEdu =
      formData.edu_general?.trim() || formData.education?.trim() || "";
    const finalData = {
      ...formData,
      fullname_used: finalFullnameUsed,
      edu_general: finalEdu,
      education: finalEdu,
      id_card_num:
        formData.service_id?.trim() || formData.id_card_num?.trim() || "",
    };
    onSave(finalData);
  };

  const currentCnqsSuggestions: string[] = SUGGESTIONS_CHUYEN_NGANH;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 overflow-hidden pl-80 transition-all">
      <div className="bg-black/20 backdrop-blur-xl border border-white/20 w-full max-w-6xl h-[95vh] rounded-[3rem] shadow-[0_8px_32px_0_rgba(0,0,0,0.6)] flex flex-col overflow-hidden animate-in zoom-in-95 font-sans">
        <div className="px-8 py-5 bg-gradient-to-r from-yellow-400/15 via-white/5 to-transparent text-yellow-400 flex items-center justify-between border-b border-white/10 shrink-0">
          <h3 className="text-lg font-black uppercase tracking-widest drop-shadow-md flex items-center gap-3">
            <span className="w-1.5 h-6 bg-yellow-400 rounded-full"></span>
            {soldier ? "CẬP NHẬT HỒ SƠ" : "THÊM HỒ SƠ QUÂN NHÂN MỚI"}
          </h3>
          <button
            onClick={onClose}
            className="p-2 bg-white/10 hover:bg-red-500/30 hover:border-red-400/50 text-white rounded-full transition border border-white/20"
          >
            <X size={18} />
          </button>
        </div>

        <form
          id="soldier-form"
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto px-8 py-6 bg-transparent custom-scrollbar"
        >
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-12 pb-24">
            <div className="space-y-6">
              <div className="w-full aspect-[3/4] bg-black/30 rounded-[2.5rem] overflow-hidden relative group border-2 border-dashed border-white/20 flex items-center justify-center shadow-inner transition-colors hover:border-yellow-400/50">
                {formData.photo ? (
                  <img
                    src={formData.photo}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Camera className="w-12 h-12 text-white" />
                )}
                <label className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 cursor-pointer transition-all">
                  <Camera className="w-8 h-8 text-yellow-400 mb-2" />
                  <input
                    type="file"
                    className="hidden"
                    accept="image/*"
                    onChange={handleFileChange}
                  />
                </label>
              </div>

              <div className="space-y-1.5 font-black uppercase">
                <label className="text-[9px] text-yellow-400 tracking-widest ml-1">
                  Phân loại đối tượng
                </label>
                <select
                  value={formData.che_do}
                  onChange={(e) =>
                    setFormData({ ...formData, che_do: e.target.value })
                  }
                  className="w-full border border-white/30 bg-zinc-800/90 text-yellow-400 rounded-2xl px-5 py-4 text-sm font-black outline-none shadow-inner cursor-pointer appearance-none hover:border-yellow-400 transition-all"
                >
                  {Object.values(SoldierCategory).map((o) => (
                    <option
                      key={o}
                      value={o}
                      className="bg-gray-900 text-white"
                    >
                      {o}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="lg:col-span-3 space-y-12">
              <FormSection
                title="I. THÔNG TIN CÁ NHÂN – QUÂN SỰ"
                icon={<User size={18} />}
              >
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
                  {/* Hàng 1 */}
                  <InputBox
                    label="Số CCCD *"
                    className="w-full border border-white/20 bg-white/10 text-white rounded-2xl px-5 py-4 text-sm font-bold outline-none focus:border-yellow-400 shadow-inner transition-all"
                    value={formData.citizen_id}
                    onChange={(v: any) =>
                      setFormData({ ...formData, citizen_id: v })
                    }
                    required
                  />
                  <ManualDateInput
                    label="Ngày cấp"
                    value={formData.citizen_id_date}
                    onChange={(v: any) =>
                      setFormData({ ...formData, citizen_id_date: v })
                    }
                  />
                  <InputBox
                    label="Nơi cấp"
                    value={formData.citizen_id_place}
                    onChange={(v: any) =>
                      setFormData({ ...formData, citizen_id_place: v })
                    }
                  />
                  <ManualDateInput
                    label="Hạn sử dụng"
                    value={formData.citizen_id_expiry}
                    onChange={(v: any) =>
                      setFormData({ ...formData, citizen_id_expiry: v })
                    }
                  />

                  {/* Hàng 2 */}
                  <InputBox
                    label="Họ tên khai sinh *"
                    value={formData.fullname_birth}
                    onChange={(v: any) => {
                      setFormData((prev: any) => {
                        const shouldSync =
                          !prev.fullname_used ||
                          prev.fullname_used === prev.fullname_birth;
                        return {
                          ...prev,
                          fullname_birth: v,
                          fullname_used: shouldSync ? v : prev.fullname_used,
                        };
                      });
                    }}
                    required
                  />
                  <InputBox
                    label="Họ tên thường dùng"
                    value={formData.fullname_used}
                    onChange={(v: any) =>
                      setFormData({ ...formData, fullname_used: v })
                    }
                    placeholder="Mặc định trùng khai sinh..."
                  />
                  <ManualDateInput
                    label="Ngày tháng năm sinh *"
                    value={formData.dob}
                    onChange={(v: any) => setFormData({ ...formData, dob: v })}
                    required
                  />
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-yellow-400 uppercase tracking-widest ml-1 min-h-[1.75rem] flex items-end">
                      Giới tính *
                    </label>
                    <select
                      value={formData.gender}
                      onChange={(e) =>
                        setFormData({ ...formData, gender: e.target.value })
                      }
                      className="w-full border border-white/20 bg-white/10 text-white rounded-2xl px-5 py-4 text-sm font-bold outline-none focus:border-yellow-400 shadow-inner transition-all"
                    >
                      <option value="Nam" className="bg-gray-900 text-white">
                        Nam
                      </option>
                      <option value="Nữ" className="bg-gray-900 text-white">
                        Nữ
                      </option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-yellow-400 uppercase tracking-widest ml-1 min-h-[1.75rem] flex items-end">
                      Đơn vị *
                    </label>
                    <UnitTreeSelect
                      units={flatUnits}
                      value={formData.unit || ""}
                      onChange={(name) =>
                        setFormData({ ...formData, unit: name })
                      }
                      variant="form"
                    />
                  </div>
                  <ManualDateInput
                    label="Tháng năm vào quân đội *"
                    value={formData.enlist_date}
                    onChange={(v: any) =>
                      setFormData({ ...formData, enlist_date: v })
                    }
                    required
                  />
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-yellow-400 uppercase tracking-widest ml-1 min-h-[1.75rem] flex items-end">
                      Diện quản lý *
                    </label>
                    <select
                      value={formData.dien_quan_ly}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          dien_quan_ly: e.target.value,
                        })
                      }
                      className="w-full border border-white/20 bg-white/10 text-white rounded-2xl px-5 py-4 text-sm font-bold outline-none focus:border-yellow-400 shadow-inner transition-all"
                    >
                      <option
                        value="Quân lực quản lý"
                        className="bg-gray-900 text-white"
                      >
                        Quân lực quản lý
                      </option>
                      <option
                        value="Cán bộ quản lý"
                        className="bg-gray-900 text-white"
                      >
                        Cán bộ quản lý
                      </option>
                    </select>
                  </div>
                  {/* Số CM quân nhân — toggle + input trong cùng 1 ô */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between ml-1">
                      <label className="text-[9px] font-black text-yellow-400 uppercase tracking-widest">
                        Số CM SQ/QNCN/HSQBS {hasServiceId && "*"}
                      </label>
                      {/* Toggle switch */}
                      <button
                        type="button"
                        onClick={() => {
                          const next = !hasServiceId;
                          setHasServiceId(next);
                          if (!next) {
                            setFormData((prev: any) => ({
                              ...prev,
                              service_id: "",
                              id_card_num: "",
                            }));
                          }
                        }}
                        title="Đã có số CM SQ/QNCN/CNVCQP/HSQBS"
                        className={`relative w-8 h-4.5 h-[18px] rounded-full transition-all shrink-0 ${
                          hasServiceId
                            ? "bg-yellow-400 shadow-[0_0_8px_rgba(250,204,21,0.4)]"
                            : "bg-white/15 hover:bg-white/25"
                        }`}
                      >
                        <span
                          className={`absolute top-[2px] w-[14px] h-[14px] rounded-full transition-all ${
                            hasServiceId
                              ? "left-[16px] bg-zinc-900"
                              : "left-[2px] bg-white/70"
                          }`}
                        />
                      </button>
                    </div>
                    <input
                      type="text"
                      value={formData.service_id}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          service_id: e.target.value,
                          id_card_num: e.target.value,
                        })
                      }
                      required={hasServiceId}
                      disabled={!hasServiceId}
                      placeholder={hasServiceId ? "Nhập số CM..." : "Chưa có"}
                      className={`w-full border rounded-2xl px-5 py-4 text-sm font-bold outline-none shadow-inner transition-all ${
                        hasServiceId
                          ? "border-yellow-400/50 bg-zinc-800/90 text-white focus:border-yellow-400"
                          : "border-white/10 bg-white/5 text-white/40 cursor-not-allowed"
                      }`}
                    />
                  </div>

                  {/* Hàng 4 */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-yellow-500/80 uppercase tracking-widest ml-1">
                      Dân tộc *
                    </label>
                    <input
                      type="text"
                      value={formData.ethnicity}
                      onChange={(e) =>
                        setFormData({ ...formData, ethnicity: e.target.value })
                      }
                      required
                      className="w-full border border-white/20 bg-white/10 text-white rounded-2xl px-5 py-4 text-sm font-bold outline-none focus:border-yellow-400 shadow-inner transition-all"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-yellow-500/80 uppercase tracking-widest ml-1">
                      Tôn giáo *
                    </label>
                    <input
                      type="text"
                      value={formData.religion}
                      onChange={(e) =>
                        setFormData({ ...formData, religion: e.target.value })
                      }
                      required
                      className="w-full border border-white/20 bg-white/10 text-white rounded-2xl px-5 py-4 text-sm font-bold outline-none focus:border-yellow-400 shadow-inner transition-all"
                    />
                  </div>
                  <InputBox
                    label="Quê quán *"
                    value={formData.native_place}
                    onChange={(v: any) =>
                      setFormData({ ...formData, native_place: v })
                    }
                    required
                  />
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-yellow-500/80 uppercase tracking-widest ml-1">
                      Nhóm máu *
                    </label>
                    <select
                      value={formData.blood_group}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          blood_group: e.target.value,
                        })
                      }
                      className="w-full border border-white/20 bg-white/10 text-white rounded-2xl px-5 py-4 text-sm font-bold outline-none shadow-inner cursor-pointer appearance-none hover:border-yellow-400/50 transition-colors"
                    >
                      {["A", "B", "O", "AB", "Chưa rõ"].map((g) => (
                        <option
                          key={g}
                          value={g}
                          className="bg-gray-900 text-white"
                        >
                          {g}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Hàng 5 */}
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-yellow-500/80 uppercase tracking-widest ml-1">
                      Diện bố trí *
                    </label>
                    <select
                      value={formData.dien_bo_tri}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          dien_bo_tri: e.target.value,
                        })
                      }
                      className="w-full border border-white/20 bg-white/10 text-white rounded-2xl px-5 py-4 text-sm font-bold outline-none shadow-inner cursor-pointer appearance-none hover:border-yellow-400/50 transition-colors"
                    >
                      <option
                        value="Chỉ huy"
                        className="bg-gray-900 text-white"
                      >
                        Chỉ huy
                      </option>
                      <option
                        value="Quản lý"
                        className="bg-gray-900 text-white"
                      >
                        Quản lý
                      </option>
                      <option
                        value="Chuyên môn"
                        className="bg-gray-900 text-white"
                      >
                        Chuyên môn
                      </option>
                      <option
                        value="Nghiệp vụ"
                        className="bg-gray-900 text-white"
                      >
                        Nghiệp vụ
                      </option>
                      <option
                        value="Bảo đảm"
                        className="bg-gray-900 text-white"
                      >
                        Bảo đảm
                      </option>
                      <option value="Khác" className="bg-gray-900 text-white">
                        Khác
                      </option>
                    </select>
                  </div>
                  <InputBox
                    label="Chức danh"
                    value={formData.position}
                    onChange={(v: any) =>
                      setFormData({ ...formData, position: v })
                    }
                  />
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-yellow-500/80 uppercase tracking-widest ml-1">
                      Cấp bậc
                    </label>
                    <select
                      value={formData.rank}
                      onChange={(e) =>
                        setFormData({ ...formData, rank: e.target.value })
                      }
                      className="w-full border border-white/20 bg-white/10 text-white rounded-2xl px-5 py-4 text-sm font-bold outline-none shadow-inner cursor-pointer appearance-none hover:border-yellow-400/50 transition-colors"
                    >
                      {[
                        "Binh nhì",
                        "Binh nhất",
                        "Hạ sĩ",
                        "Trung sĩ",
                        "Thượng sĩ",
                        "Thiếu úy",
                        "Trung úy",
                        "Thượng úy",
                        "Đại úy",
                        "Thiếu tá",
                        "Trung tá",
                        "Thượng tá",
                        "Đại tá",
                      ].map((r) => (
                        <option
                          key={r}
                          value={r}
                          className="bg-gray-900 text-white"
                        >
                          {r}
                        </option>
                      ))}
                    </select>
                  </div>
                  <ManualDateInput
                    label="Tháng năm ra khỏi quân đội"
                    value={formData.discharge_date}
                    onChange={(v: any) =>
                      setFormData({ ...formData, discharge_date: v })
                    }
                  />

                  {/* Hàng 6 */}
                  <div className="md:col-span-1">
                    <InputBox
                      label="Nơi đăng ký khai sinh"
                      value={formData.birth_place}
                      onChange={(v: any) =>
                        setFormData({ ...formData, birth_place: v })
                      }
                    />
                  </div>
                  <div className="md:col-span-3">
                    <InputBox
                      label="Nơi đăng ký khai sinh chi tiết (VD: số nhà, tổ dân phố)"
                      value={formData.birth_place_detail}
                      onChange={(v: any) =>
                        setFormData({ ...formData, birth_place_detail: v })
                      }
                    />
                  </div>
                </div>
              </FormSection>

              <FormSection
                title="II. QUÁ TRÌNH CÔNG TÁC – CHẾ ĐỘ"
                icon={<Briefcase size={18} />}
              >
                <div className="grid grid-cols-3 gap-6">
                  <ManualDateInput
                    label="Ngày nhập ngũ"
                    value={formData.enlist_date}
                    onChange={(v: any) =>
                      setFormData({ ...formData, enlist_date: v })
                    }
                  />
                  <ManualDateInput
                    label="Ngày xuất ngũ"
                    value={formData.discharge_date}
                    onChange={(v: any) =>
                      setFormData({ ...formData, discharge_date: v })
                    }
                  />
                  <ManualDateInput
                    label="Ngày tái ngũ"
                    value={formData.reenlist_date}
                    onChange={(v: any) =>
                      setFormData({ ...formData, reenlist_date: v })
                    }
                  />
                  <ManualDateInput
                    label="Ngày chuyển QNCN"
                    value={formData.to_qncn_date}
                    onChange={(v: any) =>
                      setFormData({ ...formData, to_qncn_date: v })
                    }
                  />
                  <ManualDateInput
                    label="Ngày chuyển CNV"
                    value={formData.to_cnv_date}
                    onChange={(v: any) =>
                      setFormData({ ...formData, to_cnv_date: v })
                    }
                  />
                  <InputBox
                    label="Nhóm lương"
                    value={formData.salary_group}
                    onChange={(v: any) =>
                      setFormData({ ...formData, salary_group: v })
                    }
                  />
                  <InputBox
                    label="Ngạch / bậc lương"
                    value={formData.salary_grade}
                    onChange={(v: any) =>
                      setFormData({ ...formData, salary_grade: v })
                    }
                  />
                  <InputBox
                    label="Chuyên ngành"
                    value={formData.cnqs}
                    onChange={(v: any) => setFormData({ ...formData, cnqs: v })}
                    suggestions={currentCnqsSuggestions}
                    placeholder="Chọn hoặc tự nhập..."
                  />
                  <InputBox
                    label="Bậc kỹ thuật"
                    value={formData.tech_level}
                    onChange={(v: any) =>
                      setFormData({ ...formData, tech_level: v })
                    }
                  />
                </div>
              </FormSection>

              {/* --- MỤC III ĐÃ ĐƯỢC BỐ CỤC LẠI KHOA HỌC HƠN --- */}
              <FormSection
                title="III. CHÍNH TRỊ – ĐOÀN THỂ"
                icon={<Shield size={18} />}
              >
                <div className="grid grid-cols-3 gap-6">
                  {/* HÀNG 1: THÔNG TIN ĐOÀN */}
                  <ManualDateInput
                    label="Ngày vào Đoàn"
                    value={formData.youth_union_date}
                    onChange={(v: any) =>
                      setFormData({ ...formData, youth_union_date: v })
                    }
                  />
                  <InputBox
                    label="Chức vụ Đoàn"
                    value={formData.youth_union_position}
                    onChange={(v: any) =>
                      setFormData({ ...formData, youth_union_position: v })
                    }
                    placeholder="VD: Bí thư Chi đoàn..."
                  />
                  <InputBox
                    label="Sinh hoạt Đoàn (Chi đoàn)"
                    value={formData.youth_union_place}
                    onChange={(v: any) =>
                      setFormData({ ...formData, youth_union_place: v })
                    }
                    placeholder="VD: Chi đoàn 1..."
                  />

                  {/* HÀNG 2: THÔNG TIN ĐẢNG (CƠ BẢN) */}
                  <ManualDateInput
                    label="Ngày vào Đảng"
                    value={formData.party_date}
                    onChange={(v: any) =>
                      setFormData({ ...formData, party_date: v })
                    }
                  />
                  <ManualDateInput
                    label="Ngày chính thức"
                    value={formData.party_official_date}
                    onChange={(v: any) =>
                      setFormData({ ...formData, party_official_date: v })
                    }
                  />
                  <InputBox
                    label="Chức vụ Đảng"
                    value={formData.party_position}
                    onChange={(v: any) =>
                      setFormData({ ...formData, party_position: v })
                    }
                    placeholder="VD: Đảng viên..."
                  />

                  {/* HÀNG 3: THÔNG TIN ĐẢNG (CHI TIẾT) */}
                  <div>
                    <InputBox
                      label="Số thẻ Đảng viên"
                      value={
                        formData.party_card_not_issued
                          ? ""
                          : formData.party_card_number
                      }
                      onChange={(v: any) =>
                        setFormData({ ...formData, party_card_number: v })
                      }
                      placeholder="Nhập số thẻ Đảng..."
                    />
                    <label className="flex items-center gap-2 cursor-pointer mt-3 ml-1 group">
                      <div
                        className={`w-4 h-4 rounded border flex items-center justify-center transition-all ${formData.party_card_not_issued ? "bg-yellow-400 border-yellow-400" : "bg-white/10 border-white/20 group-hover:border-yellow-400/50"}`}
                      >
                        {formData.party_card_not_issued && (
                          <span className="text-black font-black text-[10px]">
                            ✓
                          </span>
                        )}
                      </div>
                      <input
                        type="checkbox"
                        checked={formData.party_card_not_issued}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            party_card_not_issued: e.target.checked,
                          })
                        }
                        className="hidden"
                      />
                      <span className="text-[10px] font-black text-white hover:text-white group-hover:text-yellow-400 uppercase tracking-widest transition-colors">
                        Chưa cấp thẻ Đảng
                      </span>
                    </label>
                  </div>
                  <InputBox
                    label="Sinh hoạt Đảng tại (Chi bộ...)"
                    value={formData.party_activity_place}
                    onChange={(v: any) =>
                      setFormData({ ...formData, party_activity_place: v })
                    }
                    placeholder="VD: Chi bộ 1..."
                  />
                  <InputBox
                    label="Tặng huy hiệu Đảng"
                    value={formData.party_badge}
                    onChange={(v: any) =>
                      setFormData({ ...formData, party_badge: v })
                    }
                    placeholder="VD: 30 năm tuổi Đảng..."
                  />

                  {/* HÀNG 4: KHEN THƯỞNG KỶ LUẬT ĐẢNG VÀ GIA ĐÌNH */}
                  <InputBox
                    label="Khen thưởng - Kỷ luật (Đảng)"
                    value={formData.party_reward_discipline}
                    onChange={(v: any) =>
                      setFormData({ ...formData, party_reward_discipline: v })
                    }
                    placeholder="Nhập Khen thưởng / Kỷ luật Đảng..."
                  />
                  <InputBox
                    label="Thành phần gia đình"
                    value={formData.family_background}
                    onChange={(v: any) =>
                      setFormData({ ...formData, family_background: v })
                    }
                  />
                  <InputBox
                    label="Thành phần bản thân"
                    value={formData.personal_background}
                    onChange={(v: any) =>
                      setFormData({ ...formData, personal_background: v })
                    }
                  />
                </div>

                {/* Phần bổ sung thông tin thường niên */}
                <div className="mt-8 border-t border-white/10 pt-6">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-4">
                    <h5 className="text-xs font-black text-yellow-400 uppercase tracking-widest">
                      Lịch sử sinh hoạt chi bộ / công tác thường niên (Đảng
                      viên)
                    </h5>
                    <button
                      type="button"
                      onClick={() => setShowAddPartyHistory(true)}
                      className="px-4 py-2 bg-yellow-400/20 hover:bg-yellow-400/30 text-yellow-400 border border-yellow-400/30 rounded-xl text-xs font-bold transition-all uppercase tracking-wider"
                    >
                      + Thêm quá trình sinh hoạt
                    </button>
                  </div>
                  <div className="overflow-x-auto bg-white/10 border border-white/10 rounded-2xl">
                    <table className="w-full text-left text-xs min-w-[600px]">
                      <thead className="bg-white/5 border-b border-white/10 text-white hover:text-white font-bold uppercase tracking-wider">
                        <tr>
                          <th className="px-4 py-3 w-24">Năm</th>
                          <th className="px-4 py-3">
                            Chi bộ / Đơn vị sinh hoạt
                          </th>
                          <th className="px-4 py-3">
                            Chức vụ (Đảng / Chính quyền)
                          </th>
                          <th className="px-4 py-3">Ghi chú</th>
                          <th className="px-4 py-3 text-center">Minh chứng</th>
                          <th className="px-4 py-3 w-16 text-center">Xóa</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/10 font-medium">
                        {formData.party_history &&
                        formData.party_history.length > 0 ? (
                          formData.party_history.map((h: any) => (
                            <tr
                              key={h.id}
                              className="hover:bg-white/5 transition-colors"
                            >
                              <td className="px-4 py-3 font-bold text-yellow-400">
                                {h.year}
                              </td>
                              <td className="px-4 py-3 text-white">
                                {h.branch || "---"}
                              </td>
                              <td className="px-4 py-3 text-white">
                                {h.position || "---"}
                              </td>
                              <td className="px-4 py-3 text-white truncate max-w-xs">
                                {h.note || "---"}
                              </td>
                              <td className="px-4 py-3 text-center">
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
                              <td className="px-4 py-3 text-center">
                                <button
                                  type="button"
                                  onClick={() => handleDeletePartyHistory(h.id)}
                                  className="p-1 text-red-400 hover:text-red-300 font-bold transition"
                                >
                                  Xóa
                                </button>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td
                              colSpan={6}
                              className="px-4 py-8 text-center text-white italic"
                            >
                              Chưa có lịch sử sinh hoạt Đảng thường niên. Click
                              "+ Thêm quá trình sinh hoạt" để nhập.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </FormSection>

              <FormSection
                title="IV. NHÂN THÂN – VĂN HÓA"
                icon={<Heart size={18} />}
              >
                <div className="grid grid-cols-2 gap-6">
                  <InputBox
                    label="Dân tộc"
                    value={formData.ethnicity}
                    onChange={(v: any) =>
                      setFormData({ ...formData, ethnicity: v })
                    }
                  />
                  <InputBox
                    label="Tôn giáo"
                    value={formData.religion}
                    onChange={(v: any) =>
                      setFormData({ ...formData, religion: v })
                    }
                  />
                  <InputBox
                    label="Trình độ Văn hóa"
                    value={formData.edu_general}
                    onChange={(v: any) =>
                      setFormData({ ...formData, edu_general: v, education: v })
                    }
                    placeholder="VD: THPT..."
                  />
                  <InputBox
                    label="Trình độ Chuyên môn"
                    value={formData.edu_professional}
                    onChange={(v: any) =>
                      setFormData({ ...formData, edu_professional: v })
                    }
                    placeholder="VD: Đại học..."
                  />
                  <InputBox
                    label="Trình độ Chính trị"
                    value={formData.edu_political}
                    onChange={(v: any) =>
                      setFormData({ ...formData, edu_political: v })
                    }
                    placeholder="VD: Sơ cấp..."
                  />
                  <InputBox
                    label="Ngoại ngữ"
                    value={formData.language}
                    onChange={(v: any) =>
                      setFormData({ ...formData, language: v })
                    }
                  />
                  <InputBox
                    label="Mô tả sức khỏe cụ thể"
                    value={formData.health}
                    onChange={(v: any) =>
                      setFormData({ ...formData, health: v })
                    }
                  />
                  <InputBox
                    label="Hạng thương tật"
                    value={formData.disability}
                    onChange={(v: any) =>
                      setFormData({ ...formData, disability: v })
                    }
                  />
                </div>
              </FormSection>

              <FormSection
                title="V. KHEN THƯỞNG – KỶ LUẬT"
                icon={<Award size={18} />}
              >
                <div className="space-y-8">
                  {/* KHEN THƯỞNG */}
                  <div>
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-4">
                      <h5 className="text-xs font-black text-yellow-400 uppercase tracking-widest">
                        I. KHEN THƯỞNG
                      </h5>
                      <button
                        type="button"
                        onClick={() => setShowAddReward(true)}
                        className="px-4 py-2 bg-yellow-400/20 hover:bg-yellow-400/30 text-yellow-400 border border-yellow-400/30 rounded-xl text-xs font-bold transition-all uppercase tracking-wider"
                      >
                        + Thêm mới khen thưởng
                      </button>
                    </div>
                    <div className="overflow-x-auto bg-white/10 border border-white/10 rounded-2xl">
                      <table className="w-full text-left text-xs min-w-[780px]">
                        <thead className="bg-white/5 border-b border-white/10 text-white hover:text-white font-bold uppercase tracking-wider">
                          <tr>
                            <th className="px-4 py-3">Năm</th>
                            <th className="px-4 py-3">Số quyết định</th>
                            <th className="px-4 py-3">Hình thức CQ</th>
                            <th className="px-4 py-3">Cấp CQ</th>
                            <th className="px-4 py-3">Hình thức Đảng</th>
                            <th className="px-4 py-3">Cấp Đảng</th>
                            <th className="px-4 py-3">Nội dung</th>
                            <th className="px-4 py-3 text-center">
                              Minh chứng
                            </th>
                            <th className="px-4 py-3 w-16 text-center">Xóa</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10 font-medium">
                          {formData.reward_history &&
                          formData.reward_history.length > 0 ? (
                            formData.reward_history.map((r: any) => (
                              <tr
                                key={r.id}
                                className="hover:bg-white/5 transition-colors"
                              >
                                <td className="px-4 py-3 font-bold text-yellow-400">
                                  {r.year}
                                </td>
                                <td className="px-4 py-3 text-yellow-400/90 font-bold">
                                  {r.decision_number || "---"}
                                </td>
                                <td className="px-4 py-3">
                                  {r.type_cq || "---"}
                                </td>
                                <td className="px-4 py-3">
                                  {r.level_cq || "---"}
                                </td>
                                <td className="px-4 py-3">
                                  {r.type_party || "---"}
                                </td>
                                <td className="px-4 py-3">
                                  {r.level_party || "---"}
                                </td>
                                <td className="px-4 py-3 truncate max-w-xs">
                                  {r.content || "---"}
                                </td>
                                <td className="px-4 py-3 text-center">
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
                                <td className="px-4 py-3 text-center">
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteReward(r.id)}
                                    className="p-1 text-red-400 hover:text-red-300 font-bold transition"
                                  >
                                    Xóa
                                  </button>
                                </td>
                              </tr>
                            ))
                          ) : (
                            <tr>
                              <td
                                colSpan={9}
                                className="px-4 py-6 text-center text-white italic"
                              >
                                Chưa có thông tin khen thưởng.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* KỶ LUẬT */}
                  <div>
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-4">
                      <h5 className="text-xs font-black text-red-400 uppercase tracking-widest">
                        II. KỶ LUẬT
                      </h5>
                      <button
                        type="button"
                        onClick={() => setShowAddDiscipline(true)}
                        className="px-4 py-2 bg-yellow-400/20 hover:bg-yellow-400/30 text-yellow-400 border border-yellow-400/30 rounded-xl text-xs font-bold transition-all uppercase tracking-wider"
                      >
                        + Thêm mới kỷ luật
                      </button>
                    </div>
                    <div className="overflow-x-auto bg-white/10 border border-white/10 rounded-2xl">
                      <table className="w-full text-left text-xs min-w-[820px]">
                        <thead className="bg-white/5 border-b border-white/10 text-white hover:text-white font-bold uppercase tracking-wider">
                          <tr>
                            <th className="px-4 py-3">Năm</th>
                            <th className="px-4 py-3">Số quyết định</th>
                            <th className="px-4 py-3">Hình thức CQ</th>
                            <th className="px-4 py-3">Cấp CQ</th>
                            <th className="px-4 py-3">Hình thức Đảng</th>
                            <th className="px-4 py-3">Cấp Đảng</th>
                            <th className="px-4 py-3">Nội dung vi phạm</th>
                            <th className="px-4 py-3">Ghi chú</th>
                            <th className="px-4 py-3 text-center">
                              Minh chứng
                            </th>
                            <th className="px-4 py-3 w-16 text-center">Xóa</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10 font-medium">
                          {formData.discipline_history &&
                          formData.discipline_history.length > 0 ? (
                            formData.discipline_history.map((r: any) => (
                              <tr
                                key={r.id}
                                className="hover:bg-white/5 transition-colors"
                              >
                                <td className="px-4 py-3 font-bold text-red-400">
                                  {r.year}
                                </td>
                                <td className="px-4 py-3 text-red-400/90 font-bold">
                                  {r.decision_number || "---"}
                                </td>
                                <td className="px-4 py-3">
                                  {r.type_cq || "---"}
                                </td>
                                <td className="px-4 py-3">
                                  {r.level_cq || "---"}
                                </td>
                                <td className="px-4 py-3">
                                  {r.type_party || "---"}
                                </td>
                                <td className="px-4 py-3">
                                  {r.level_party || "---"}
                                </td>
                                <td className="px-4 py-3 truncate max-w-xs">
                                  {r.violation_content || "---"}
                                </td>
                                <td className="px-4 py-3 truncate max-w-xs">
                                  {r.note || "---"}
                                </td>
                                <td className="px-4 py-3 text-center">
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
                                <td className="px-4 py-3 text-center">
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteDiscipline(r.id)}
                                    className="p-1 text-red-400 hover:text-red-300 font-bold transition"
                                  >
                                    Xóa
                                  </button>
                                </td>
                              </tr>
                            ))
                          ) : (
                            <tr>
                              <td
                                colSpan={10}
                                className="px-4 py-6 text-center text-white italic"
                              >
                                Chưa có thông tin kỷ luật.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </FormSection>

              <FormSection
                title="VI. ĐÀO TẠO – HỌC VẤN"
                icon={<GraduationCap size={18} />}
              >
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-2">
                    <h5 className="text-xs font-black text-yellow-500 uppercase tracking-widest">
                      Danh sách quá trình đào tạo
                    </h5>
                    <button
                      type="button"
                      onClick={() => setShowAddTraining(true)}
                      className="px-4 py-2 bg-yellow-400/20 hover:bg-yellow-400/30 text-yellow-400 border border-yellow-400/30 rounded-xl text-xs font-bold transition-all uppercase tracking-wider"
                    >
                      + Thêm mới quá trình đào tạo
                    </button>
                  </div>
                  <div className="overflow-x-auto bg-white/10 border border-white/10 rounded-2xl">
                    <table className="w-full text-left text-xs min-w-[500px]">
                      <thead className="bg-white/5 border-b border-white/10 text-white hover:text-white font-bold uppercase tracking-wider">
                        <tr>
                          <th className="px-4 py-3">Tên trường</th>
                          <th className="px-4 py-3">Cấp học</th>
                          <th className="px-4 py-3">Ngành học</th>
                          <th className="px-4 py-3">Thời gian học</th>
                          <th className="px-4 py-3 text-center">Minh chứng</th>
                          <th className="px-4 py-3 w-16 text-center">Xóa</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/10 font-medium">
                        {formData.training_history &&
                        formData.training_history.length > 0 ? (
                          formData.training_history.map((t: any) => (
                            <tr
                              key={t.id}
                              className="hover:bg-white/5 transition-colors"
                            >
                              <td className="px-4 py-3 font-bold text-white">
                                {t.school_name || "---"}
                              </td>
                              <td className="px-4 py-3 text-white">
                                {t.degree_level || "---"}
                              </td>
                              <td className="px-4 py-3 text-white">
                                {t.major || "---"}
                              </td>
                              <td className="px-4 py-3 text-white">
                                {t.duration || "---"}
                              </td>
                              <td className="px-4 py-3 text-center">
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
                              <td className="px-4 py-3 text-center">
                                <button
                                  type="button"
                                  onClick={() => handleDeleteTraining(t.id)}
                                  className="p-1 text-red-400 hover:text-red-300 font-bold transition"
                                >
                                  Xóa
                                </button>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td
                              colSpan={6}
                              className="px-4 py-6 text-center text-white italic"
                            >
                              Chưa có quá trình đào tạo.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </FormSection>

              <FormSection
                title="VII. NGUYÊN QUÁN – CƯ TRÚ"
                icon={<MapPin size={18} />}
              >
                <div className="grid grid-cols-2 gap-6">
                  <InputBox
                    label="Nguyên quán"
                    value={formData.native_place}
                    onChange={(v: any) =>
                      setFormData({ ...formData, native_place: v })
                    }
                  />
                  <InputBox
                    label="Trú quán"
                    value={formData.residence}
                    onChange={(v: any) =>
                      setFormData({ ...formData, residence: v })
                    }
                  />
                  <InputBox
                    label="Khi cần báo tin cho ai, ở đâu?"
                    value={formData.emergency_contact}
                    onChange={(v: any) =>
                      setFormData({ ...formData, emergency_contact: v })
                    }
                  />
                </div>
              </FormSection>

              <FormSection title="VIII. GIA ĐÌNH" icon={<Users size={18} />}>
                <div className="grid grid-cols-2 gap-6">
                  <InputBox
                    label="Họ tên Cha"
                    value={formData.father_name}
                    onChange={(v: any) =>
                      setFormData({ ...formData, father_name: v })
                    }
                  />
                  <InputBox
                    label="Họ tên Mẹ"
                    value={formData.mother_name}
                    onChange={(v: any) =>
                      setFormData({ ...formData, mother_name: v })
                    }
                  />
                  <InputBox
                    label="Họ tên Vợ/Chồng"
                    value={formData.spouse_name}
                    onChange={(v: any) =>
                      setFormData({ ...formData, spouse_name: v })
                    }
                  />
                  <InputBox
                    label="Họ và tên con"
                    value={formData.children_count}
                    onChange={(v: any) =>
                      setFormData({ ...formData, children_count: v })
                    }
                    placeholder="VD: Nguyễn Văn A - 2018, Nguyễn Thị B - 2021..."
                  />
                </div>
              </FormSection>
              <FormSection
                title="IX. BỔ SUNG CÁC THÔNG TIN KHÁC"
                icon={<GraduationCap size={18} />}
              >
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-2">
                    <h5 className="text-xs font-black text-yellow-500 uppercase tracking-widest">
                      BỔ SUNG THÔNG TIN
                    </h5>
                    <button
                      type="button"
                      onClick={() => setShowAddInfo(true)}
                      className="px-4 py-2 bg-yellow-400/20 hover:bg-yellow-400/30 text-yellow-400 border border-yellow-400/30 rounded-xl text-xs font-bold transition-all uppercase tracking-wider"
                    >
                      + Thêm mới thông tin
                    </button>
                  </div>
                  <div></div>
                </div>
              </FormSection>
            </div>
          </div>
        </form>

        {/* Đặt sau </form>, trước thẻ đóng div modal */}
        <div className="px-8 py-4 border-t border-white/10 bg-white/5 backdrop-blur-md flex justify-end gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-3 border border-white/20 text-white/80 hover:bg-white/10 rounded-xl text-xs font-black uppercase tracking-wider transition-all"
          >
            Hủy bỏ
          </button>
          <button
            type="submit"
            form="soldier-form"
            className="px-8 py-3 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-black uppercase tracking-wider shadow-[0_0_15px_rgba(239,68,68,0.3)] transition-all active:scale-95 flex items-center gap-2"
          >
            <Save size={16} /> Lưu hồ sơ quân nhân
          </button>
        </div>

        {/* --- CÁC SUB-MODAL THÊM MỚI QUÁ TRÌNH (Đặt ngoài form chính để tránh lỗi form lồng nhau) --- */}
        {showAddReward && (
            <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-950/55 backdrop-blur-md p-3 sm:p-4 animate-in fade-in duration-200">
              <div className="w-full max-w-lg rounded-2xl sm:rounded-[2rem] bg-[#0d274b]/80 backdrop-blur-2xl backdrop-saturate-150 border border-white/25 shadow-[0_24px_60px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.25)] overflow-hidden flex flex-col max-h-[88vh]">

                {/* Header giống modal cha: vạch vàng + tiêu đề vàng + nút X tròn */}
                <div className="flex justify-between items-center px-5 sm:px-6 py-4 border-b border-white/15 bg-white/[0.06] shrink-0">
                  <h4 className="text-yellow-400 font-black uppercase text-xs sm:text-sm tracking-wider flex items-center gap-2.5 drop-shadow">
                    <span className="w-1 h-5 bg-yellow-400 rounded-full shrink-0" />
                    <Award size={17} className="shrink-0" />
                    <span>Thêm mới quá trình khen thưởng</span>
                  </h4>
                  <button
                      type="button"
                      onClick={() => setShowAddReward(false)}
                      className="p-2 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 border border-white/15 rounded-full transition-all active:scale-95"
                      title="Đóng"
                  >
                    <X size={16} />
                  </button>
                </div>

                {/* Form nội dung với ô nhập kính mờ trắng/10 giống modal cha */}
                <form
                    id="reward-form"
                    onSubmit={handleAddReward}
                    className="flex-1 min-h-0 overflow-y-auto custom-scrollbar p-5 sm:p-6 space-y-4 text-xs"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="space-y-1.5">
                      <label className="block text-[10px] text-yellow-400 font-extrabold uppercase tracking-wider">
                        Năm *
                      </label>
                      <input
                          type="number"
                          required
                          value={newReward.year}
                          onChange={(e) =>
                              setNewReward({
                                ...newReward,
                                year: Number(e.target.value),
                              })
                          }
                          className="w-full border border-white/20 bg-white/10 focus:bg-white/15 text-white rounded-xl px-4 py-2.5 outline-none focus:border-yellow-400/80 font-bold shadow-inner transition-all"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-[10px] text-yellow-400 font-extrabold uppercase tracking-wider">
                        Số quyết định
                      </label>
                      <input
                          type="text"
                          value={newReward.decision_number}
                          onChange={(e) =>
                              setNewReward({
                                ...newReward,
                                decision_number: e.target.value,
                              })
                          }
                          className="w-full border border-white/20 bg-white/10 focus:bg-white/15 text-white placeholder-white/50 rounded-xl px-4 py-2.5 outline-none focus:border-yellow-400/80 font-bold shadow-inner transition-all"
                          placeholder="VD: 12/QĐ-BTL..."
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="space-y-1.5">
                      <label className="block text-[10px] text-yellow-400 font-extrabold uppercase tracking-wider">
                        Hình thức (CQ)
                      </label>
                      <input
                          type="text"
                          value={newReward.type_cq}
                          onChange={(e) =>
                              setNewReward({ ...newReward, type_cq: e.target.value })
                          }
                          className="w-full border border-white/20 bg-white/10 focus:bg-white/15 text-white placeholder-white/50 rounded-xl px-4 py-2.5 outline-none focus:border-yellow-400/80 font-bold shadow-inner transition-all"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-[10px] text-yellow-400 font-extrabold uppercase tracking-wider">
                        Cấp khen thưởng (CQ)
                      </label>
                      <input
                          type="text"
                          value={newReward.level_cq}
                          onChange={(e) =>
                              setNewReward({
                                ...newReward,
                                level_cq: e.target.value,
                              })
                          }
                          className="w-full border border-white/20 bg-white/10 focus:bg-white/15 text-white placeholder-white/50 rounded-xl px-4 py-2.5 outline-none focus:border-yellow-400/80 font-bold shadow-inner transition-all"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="space-y-1.5">
                      <label className="block text-[10px] text-yellow-400 font-extrabold uppercase tracking-wider">
                        Hình thức (Đảng)
                      </label>
                      <input
                          type="text"
                          value={newReward.type_party}
                          onChange={(e) =>
                              setNewReward({
                                ...newReward,
                                type_party: e.target.value,
                              })
                          }
                          className="w-full border border-white/20 bg-white/10 focus:bg-white/15 text-white placeholder-white/50 rounded-xl px-4 py-2.5 outline-none focus:border-yellow-400/80 font-bold shadow-inner transition-all"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-[10px] text-yellow-400 font-extrabold uppercase tracking-wider">
                        Cấp khen thưởng (Đảng)
                      </label>
                      <input
                          type="text"
                          value={newReward.level_party}
                          onChange={(e) =>
                              setNewReward({
                                ...newReward,
                                level_party: e.target.value,
                              })
                          }
                          className="w-full border border-white/20 bg-white/10 focus:bg-white/15 text-white placeholder-white/50 rounded-xl px-4 py-2.5 outline-none focus:border-yellow-400/80 font-bold shadow-inner transition-all"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-[10px] text-yellow-400 font-extrabold uppercase tracking-wider">
                      Nội dung
                    </label>
                    <textarea
                        rows={3}
                        value={newReward.content}
                        onChange={(e) =>
                            setNewReward({ ...newReward, content: e.target.value })
                        }
                        className="w-full border border-white/20 bg-white/10 focus:bg-white/15 text-white placeholder-white/50 rounded-xl px-4 py-2.5 outline-none focus:border-yellow-400/80 min-h-[72px] font-semibold shadow-inner resize-y transition-all"
                        placeholder="Nhập nội dung khen thưởng..."
                    />
                  </div>

                  {/* Đính kèm ảnh bằng khen / giấy khen hoặc file PDF */}
                  <div className="space-y-1.5 pt-1">
                    <label className="text-[10px] text-yellow-400 font-extrabold uppercase tracking-wider flex items-center justify-between gap-2">
                      <span>Hình ảnh giấy khen / Bằng khen / File PDF</span>
                      {newReward.file_name && (
                          <span className="text-emerald-400 text-[10px] font-bold">
                ✓ Đã đính kèm
              </span>
                      )}
                    </label>

                    <div className="flex items-center gap-2 min-w-0">
                      <label className="flex-1 min-w-0 flex items-center justify-center gap-2 px-4 py-2.5 bg-white/10 hover:bg-yellow-400/15 border border-dashed border-yellow-400/50 hover:border-yellow-400 rounded-xl cursor-pointer transition-all text-yellow-300 font-bold uppercase">
                        <Paperclip size={14} className="shrink-0" />
                        <span className="truncate text-[11px]">
                {newReward.file_name
                    ? newReward.file_name
                    : "Chọn ảnh hoặc file PDF..."}
              </span>
                        <input
                            type="file"
                            accept="image/*,application/pdf,.pdf"
                            onChange={(e) => handleAttachmentChange(e, "reward")}
                            className="hidden"
                        />
                      </label>

                      {newReward.file_attachment && (
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                                type="button"
                                onClick={() =>
                                    setPreviewAttachment({
                                      url: newReward.file_attachment,
                                      name: newReward.file_name,
                                      type: newReward.file_type,
                                    })
                                }
                                className="p-2.5 bg-yellow-400/20 text-yellow-300 border border-yellow-400/40 rounded-xl hover:bg-yellow-400/30 transition-all active:scale-95"
                                title="Xem trước file"
                            >
                              <Eye size={15} />
                            </button>
                            <button
                                type="button"
                                onClick={() =>
                                    setNewReward((prev: any) => ({
                                      ...prev,
                                      file_attachment: "",
                                      file_name: "",
                                      file_type: "",
                                    }))
                                }
                                className="p-2.5 bg-red-500/20 text-red-300 border border-red-500/40 rounded-xl hover:bg-red-500/30 transition-all active:scale-95"
                                title="Xóa đính kèm"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                      )}
                    </div>
                  </div>
                </form>

                {/* Footer giống modal cha */}
                <div className="px-5 sm:px-6 py-4 border-t border-white/15 bg-white/[0.05] flex justify-end gap-2.5 shrink-0">
                  <button
                      type="button"
                      onClick={() => setShowAddReward(false)}
                      className="px-5 py-2.5 bg-white/10 hover:bg-white/20 border border-white/20 text-white rounded-xl text-[11px] tracking-wider uppercase font-bold transition-all active:scale-95"
                  >
                    Hủy
                  </button>
                  <button
                      type="submit"
                      form="reward-form"
                      className="px-6 py-2.5 bg-red-600 hover:bg-red-500 text-white rounded-xl text-[11px] tracking-wider uppercase font-black shadow-[0_0_20px_rgba(239,68,68,0.4)] transition-all active:scale-95"
                  >
                    Lưu
                  </button>
                </div>
              </div>
            </div>
        )}

        {showAddInfo && (
            <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-950/60 backdrop-blur-md p-3 sm:p-4 animate-in fade-in duration-200">
              <div className="w-full max-w-lg rounded-2xl sm:rounded-[2rem] bg-gradient-to-b from-[#0d284d]/95 via-[#091d3a]/95 to-[#061429]/95 backdrop-blur-2xl border border-white/25 ring-1 ring-yellow-400/20 shadow-[0_25px_60px_-12px_rgba(0,0,0,0.85),0_0_30px_rgba(56,189,248,0.12)] overflow-hidden flex flex-col max-h-[88vh]">

                {/* Header đồng bộ với modal cha */}
                <div className="flex justify-between items-center px-5 sm:px-6 py-4 border-b border-white/15 bg-white/[0.06] shrink-0">
                  <h4 className="text-yellow-400 font-black uppercase text-xs sm:text-sm tracking-widest flex items-center gap-2.5 drop-shadow">
                    <span className="w-1 h-4 bg-yellow-400 rounded-full shadow-[0_0_8px_rgba(250,204,21,0.8)]" />
                    <FileText size={16} className="shrink-0" />
                    <span>Thêm mới thông tin</span>
                  </h4>
                  <button
                      type="button"
                      onClick={() => setShowAddInfo(false)}
                      className="p-1.5 text-white/70 hover:text-white bg-white/10 hover:bg-white/20 border border-white/15 rounded-full transition-all"
                      title="Đóng"
                  >
                    <X size={16} />
                  </button>
                </div>

                {/* Nội dung Form */}
                <form
                    id="info-form"
                    onSubmit={handleAddInfo}
                    className="flex-1 min-h-0 overflow-y-auto custom-scrollbar p-5 sm:p-6 space-y-4 text-xs"
                >
                  <div className="space-y-1.5">
                    <label className="block text-[10px] text-yellow-400 font-black uppercase tracking-widest">
                      Nội dung thông tin
                    </label>
                    <textarea
                        required
                        rows={4}
                        value={newInfo.content}
                        onChange={(e) =>
                            setNewInfo({ ...newInfo, content: e.target.value })
                        }
                        className="w-full border border-white/20 bg-black/35 focus:bg-black/45 text-white rounded-xl px-4 py-3 outline-none focus:border-yellow-400/80 focus:ring-2 focus:ring-yellow-400/20 font-semibold text-xs sm:text-sm placeholder-white/40 resize-y transition-all shadow-inner"
                        placeholder="Nhập nội dung thông tin bổ sung..."
                    />
                  </div>

                  <div className="space-y-1.5 pt-1">
                    <label className="text-[10px] text-yellow-400 font-black uppercase tracking-widest flex items-center justify-between gap-2">
                      <span>File đính kèm (ảnh / PDF)</span>
                      {newInfo.file_name && (
                          <span className="text-emerald-400 text-[10px] font-bold normal-case">
                ✓ Đã đính kèm
              </span>
                      )}
                    </label>

                    <div className="flex items-center gap-2 min-w-0">
                      <label className="flex-1 min-w-0 flex items-center justify-center gap-2 px-4 py-3 bg-black/25 hover:bg-yellow-400/10 border border-dashed border-yellow-400/45 hover:border-yellow-400 rounded-xl cursor-pointer transition-all text-yellow-400 hover:text-yellow-300 font-bold uppercase">
                        <Paperclip size={15} className="shrink-0" />
                        <span className="truncate text-[11px]">
                {newInfo.file_name
                    ? newInfo.file_name
                    : "Chọn ảnh hoặc file PDF..."}
              </span>
                        <input
                            type="file"
                            accept="image/*,application/pdf,.pdf"
                            onChange={handleInfoAttachmentChange}
                            className="hidden"
                        />
                      </label>

                      {newInfo.file_attachment && (
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                                type="button"
                                onClick={() =>
                                    setPreviewAttachment({
                                      url: newInfo.file_attachment,
                                      name: newInfo.file_name,
                                      type: newInfo.file_type,
                                    })
                                }
                                className="p-3 bg-yellow-400/15 text-yellow-400 border border-yellow-400/35 rounded-xl hover:bg-yellow-400/25 transition-all active:scale-95"
                                title="Xem trước file"
                            >
                              <Eye size={15} />
                            </button>
                            <button
                                type="button"
                                onClick={() =>
                                    setNewInfo((prev: any) => ({
                                      ...prev,
                                      file_attachment: "",
                                      file_name: "",
                                      file_type: "",
                                    }))
                                }
                                className="p-3 bg-red-500/15 text-red-400 border border-red-500/35 rounded-xl hover:bg-red-500/25 transition-all active:scale-95"
                                title="Xóa đính kèm"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                      )}
                    </div>
                  </div>
                </form>

                {/* Footer đồng bộ nút Hủy & Lưu */}
                <div className="px-5 sm:px-6 py-3.5 sm:py-4 border-t border-white/15 bg-white/[0.04] flex justify-end gap-2.5 shrink-0">
                  <button
                      type="button"
                      onClick={() => setShowAddInfo(false)}
                      className="px-5 py-2.5 bg-white/5 hover:bg-white/15 border border-white/20 text-white/85 rounded-xl text-[11px] tracking-wider uppercase font-bold transition-all active:scale-95"
                  >
                    Hủy
                  </button>
                  <button
                      type="submit"
                      form="info-form"
                      className="px-6 py-2.5 bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-400 text-white rounded-xl text-[11px] tracking-wider uppercase font-black shadow-[0_0_20px_rgba(239,68,68,0.4)] transition-all active:scale-95"
                  >
                    Lưu
                  </button>
                </div>
              </div>
            </div>
        )}

        {showAddDiscipline && (
            <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-950/55 backdrop-blur-md p-3 sm:p-4 animate-in fade-in duration-200">
              <div className="w-full max-w-lg rounded-2xl sm:rounded-[2rem] bg-[#0d274b]/80 backdrop-blur-2xl backdrop-saturate-150 border border-white/25 shadow-[0_24px_60px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.25)] overflow-hidden flex flex-col max-h-[88vh]">

                {/* Header giống modal cha */}
                <div className="flex justify-between items-center px-5 sm:px-6 py-4 border-b border-white/15 bg-white/[0.06] shrink-0">
                  <h4 className="text-yellow-400 font-black uppercase text-xs sm:text-sm tracking-wider flex items-center gap-2.5 drop-shadow">
                    <span className="w-1 h-5 bg-yellow-400 rounded-full shrink-0" />
                    <ShieldAlert size={17} className="shrink-0" />
                    <span>Thêm mới quá trình kỷ luật</span>
                  </h4>
                  <button
                      type="button"
                      onClick={() => setShowAddDiscipline(false)}
                      className="p-2 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 border border-white/15 rounded-full transition-all active:scale-95"
                      title="Đóng"
                  >
                    <X size={16} />
                  </button>
                </div>

                {/* Body — scroll được */}
                <form
                    id="discipline-form"
                    onSubmit={handleAddDiscipline}
                    className="flex-1 min-h-0 overflow-y-auto custom-scrollbar p-5 sm:p-6 space-y-4 text-xs"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="space-y-1.5">
                      <label className="block text-[10px] text-yellow-400 font-extrabold uppercase tracking-wider">
                        Năm *
                      </label>
                      <input
                          type="number"
                          required
                          value={newDiscipline.year}
                          onChange={(e) =>
                              setNewDiscipline({
                                ...newDiscipline,
                                year: Number(e.target.value),
                              })
                          }
                          className="w-full border border-white/20 bg-white/10 focus:bg-white/15 text-white rounded-xl px-4 py-2.5 outline-none focus:border-yellow-400/80 font-bold shadow-inner transition-all"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-[10px] text-yellow-400 font-extrabold uppercase tracking-wider">
                        Số quyết định
                      </label>
                      <input
                          type="text"
                          value={newDiscipline.decision_number}
                          onChange={(e) =>
                              setNewDiscipline({
                                ...newDiscipline,
                                decision_number: e.target.value,
                              })
                          }
                          className="w-full border border-white/20 bg-white/10 focus:bg-white/15 text-white placeholder-white/50 rounded-xl px-4 py-2.5 outline-none focus:border-yellow-400/80 font-bold shadow-inner transition-all"
                          placeholder="VD: 54/QĐ-KL..."
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="space-y-1.5">
                      <label className="block text-[10px] text-yellow-400 font-extrabold uppercase tracking-wider">
                        Hình thức (CQ)
                      </label>
                      <input
                          type="text"
                          value={newDiscipline.type_cq}
                          onChange={(e) =>
                              setNewDiscipline({
                                ...newDiscipline,
                                type_cq: e.target.value,
                              })
                          }
                          className="w-full border border-white/20 bg-white/10 focus:bg-white/15 text-white placeholder-white/50 rounded-xl px-4 py-2.5 outline-none focus:border-yellow-400/80 font-bold shadow-inner transition-all"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-[10px] text-yellow-400 font-extrabold uppercase tracking-wider">
                        Cấp kỷ luật (CQ)
                      </label>
                      <input
                          type="text"
                          value={newDiscipline.level_cq}
                          onChange={(e) =>
                              setNewDiscipline({
                                ...newDiscipline,
                                level_cq: e.target.value,
                              })
                          }
                          className="w-full border border-white/20 bg-white/10 focus:bg-white/15 text-white placeholder-white/50 rounded-xl px-4 py-2.5 outline-none focus:border-yellow-400/80 font-bold shadow-inner transition-all"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="space-y-1.5">
                      <label className="block text-[10px] text-yellow-400 font-extrabold uppercase tracking-wider">
                        Hình thức (Đảng)
                      </label>
                      <input
                          type="text"
                          value={newDiscipline.type_party}
                          onChange={(e) =>
                              setNewDiscipline({
                                ...newDiscipline,
                                type_party: e.target.value,
                              })
                          }
                          className="w-full border border-white/20 bg-white/10 focus:bg-white/15 text-white placeholder-white/50 rounded-xl px-4 py-2.5 outline-none focus:border-yellow-400/80 font-bold shadow-inner transition-all"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-[10px] text-yellow-400 font-extrabold uppercase tracking-wider">
                        Cấp kỷ luật (Đảng)
                      </label>
                      <input
                          type="text"
                          value={newDiscipline.level_party}
                          onChange={(e) =>
                              setNewDiscipline({
                                ...newDiscipline,
                                level_party: e.target.value,
                              })
                          }
                          className="w-full border border-white/20 bg-white/10 focus:bg-white/15 text-white placeholder-white/50 rounded-xl px-4 py-2.5 outline-none focus:border-yellow-400/80 font-bold shadow-inner transition-all"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-[10px] text-yellow-400 font-extrabold uppercase tracking-wider">
                      Nội dung vi phạm
                    </label>
                    <input
                        type="text"
                        value={newDiscipline.violation_content}
                        onChange={(e) =>
                            setNewDiscipline({
                              ...newDiscipline,
                              violation_content: e.target.value,
                            })
                        }
                        className="w-full border border-white/20 bg-white/10 focus:bg-white/15 text-white placeholder-white/50 rounded-xl px-4 py-2.5 outline-none focus:border-yellow-400/80 font-semibold shadow-inner transition-all"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-[10px] text-yellow-400 font-extrabold uppercase tracking-wider">
                      Ghi chú
                    </label>
                    <input
                        type="text"
                        value={newDiscipline.note}
                        onChange={(e) =>
                            setNewDiscipline({
                              ...newDiscipline,
                              note: e.target.value,
                            })
                        }
                        className="w-full border border-white/20 bg-white/10 focus:bg-white/15 text-white placeholder-white/50 rounded-xl px-4 py-2.5 outline-none focus:border-yellow-400/80 font-semibold shadow-inner transition-all"
                    />
                  </div>

                  {/* Đính kèm quyết định kỷ luật (Ảnh hoặc PDF) */}
                  <div className="space-y-1.5 pt-1">
                    <label className="text-[10px] text-yellow-400 font-extrabold uppercase tracking-wider flex items-center justify-between gap-2">
                      <span>Hình ảnh quyết định / Văn bản kỷ luật / File PDF</span>
                      {newDiscipline.file_name && (
                          <span className="text-emerald-400 text-[10px] font-bold">
                ✓ Đã đính kèm
              </span>
                      )}
                    </label>

                    <div className="flex items-center gap-2 min-w-0">
                      <label className="flex-1 min-w-0 flex items-center justify-center gap-2 px-4 py-2.5 bg-white/10 hover:bg-red-500/15 border border-dashed border-red-400/50 hover:border-red-400 rounded-xl cursor-pointer transition-all text-red-300 font-bold uppercase">
                        <Paperclip size={14} className="shrink-0" />
                        <span className="truncate text-[11px]">
                {newDiscipline.file_name
                    ? newDiscipline.file_name
                    : "Chọn ảnh hoặc file PDF..."}
              </span>
                        <input
                            type="file"
                            accept="image/*,application/pdf,.pdf"
                            onChange={(e) => handleAttachmentChange(e, "discipline")}
                            className="hidden"
                        />
                      </label>

                      {newDiscipline.file_attachment && (
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                                type="button"
                                onClick={() =>
                                    setPreviewAttachment({
                                      url: newDiscipline.file_attachment,
                                      name: newDiscipline.file_name,
                                      type: newDiscipline.file_type,
                                    })
                                }
                                className="p-2.5 bg-yellow-400/20 text-yellow-300 border border-yellow-400/40 rounded-xl hover:bg-yellow-400/30 transition-all active:scale-95"
                                title="Xem trước file"
                            >
                              <Eye size={15} />
                            </button>
                            <button
                                type="button"
                                onClick={() =>
                                    setNewDiscipline((prev: any) => ({
                                      ...prev,
                                      file_attachment: "",
                                      file_name: "",
                                      file_type: "",
                                    }))
                                }
                                className="p-2.5 bg-red-500/20 text-red-300 border border-red-500/40 rounded-xl hover:bg-red-500/30 transition-all active:scale-95"
                                title="Xóa đính kèm"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                      )}
                    </div>
                  </div>
                </form>

                {/* Footer giống modal cha */}
                <div className="px-5 sm:px-6 py-4 border-t border-white/15 bg-white/[0.05] flex justify-end gap-2.5 shrink-0">
                  <button
                      type="button"
                      onClick={() => setShowAddDiscipline(false)}
                      className="px-5 py-2.5 bg-white/10 hover:bg-white/20 border border-white/20 text-white rounded-xl text-[11px] tracking-wider uppercase font-bold transition-all active:scale-95"
                  >
                    Hủy
                  </button>
                  <button
                      type="submit"
                      form="discipline-form"
                      className="px-6 py-2.5 bg-red-600 hover:bg-red-500 text-white rounded-xl text-[11px] tracking-wider uppercase font-black shadow-[0_0_20px_rgba(239,68,68,0.4)] transition-all active:scale-95"
                  >
                    Lưu
                  </button>
                </div>
              </div>
            </div>
        )}

        {showAddTraining && (
            <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-950/55 backdrop-blur-md p-3 sm:p-4 animate-in fade-in duration-200">
              <div className="w-full max-w-lg rounded-2xl sm:rounded-[2rem] bg-[#0d274b]/80 backdrop-blur-md backdrop-saturate-150 border border-white/25 shadow-[0_24px_60px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.25)] overflow-hidden flex flex-col max-h-[88vh]">

                {/* Header giống modal cha */}
                <div className="flex justify-between items-center px-5 sm:px-6 py-4 border-b border-white/15 bg-white/[0.06] shrink-0">
                  <h4 className="text-yellow-400 font-black uppercase text-xs sm:text-sm tracking-wider flex items-center gap-2.5 drop-shadow">
                    <span className="w-1 h-5 bg-yellow-400 rounded-full shrink-0" />
                    <span>Thêm mới quá trình đào tạo</span>
                  </h4>
                  <button
                      type="button"
                      onClick={() => setShowAddTraining(false)}
                      className="p-2 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 border border-white/15 rounded-full transition-all active:scale-95 shrink-0"
                      title="Đóng"
                  >
                    <X size={16} />
                  </button>
                </div>

                {/* Body — scroll được trên màn hình nhỏ */}
                <form
                    id="training-form"
                    onSubmit={handleAddTraining}
                    className="flex-1 min-h-0 overflow-y-auto custom-scrollbar p-5 sm:p-6 space-y-4 text-xs"
                >
                  <div className="space-y-1.5">
                    <label className="block text-[10px] text-yellow-400 font-extrabold uppercase tracking-wider">
                      Tên trường *
                    </label>
                    <input
                        type="text"
                        required
                        value={newTraining.school_name}
                        onChange={(e) =>
                            setNewTraining({
                              ...newTraining,
                              school_name: e.target.value,
                            })
                        }
                        className="w-full border border-white/20 bg-white/10 focus:bg-white/15 text-white placeholder-white/50 rounded-xl px-4 py-2.5 outline-none focus:border-yellow-400/80 font-bold shadow-inner transition-all"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="space-y-1.5">
                      <label className="block text-[10px] text-yellow-400 font-extrabold uppercase tracking-wider">
                        Cấp học
                      </label>
                      <input
                          type="text"
                          value={newTraining.degree_level}
                          onChange={(e) =>
                              setNewTraining({
                                ...newTraining,
                                degree_level: e.target.value,
                              })
                          }
                          className="w-full border border-white/20 bg-white/10 focus:bg-white/15 text-white placeholder-white/50 rounded-xl px-4 py-2.5 outline-none focus:border-yellow-400/80 font-bold shadow-inner transition-all"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-[10px] text-yellow-400 font-extrabold uppercase tracking-wider">
                        Thời gian học
                      </label>
                      <input
                          type="text"
                          value={newTraining.duration}
                          onChange={(e) =>
                              setNewTraining({
                                ...newTraining,
                                duration: e.target.value,
                              })
                          }
                          className="w-full border border-white/20 bg-white/10 focus:bg-white/15 text-white placeholder-white/50 rounded-xl px-4 py-2.5 outline-none focus:border-yellow-400/80 font-bold shadow-inner transition-all"
                          placeholder="VD: 2020-2024..."
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-[10px] text-yellow-400 font-extrabold uppercase tracking-wider">
                      Ngành học
                    </label>
                    <input
                        type="text"
                        value={newTraining.major}
                        onChange={(e) =>
                            setNewTraining({ ...newTraining, major: e.target.value })
                        }
                        className="w-full border border-white/20 bg-white/10 focus:bg-white/15 text-white placeholder-white/50 rounded-xl px-4 py-2.5 outline-none focus:border-yellow-400/80 font-bold shadow-inner transition-all"
                    />
                  </div>

                  {/* Đính kèm văn bằng / chứng chỉ (Ảnh hoặc PDF) */}
                  <div className="space-y-1.5 pt-1">
                    <label className="text-[10px] text-yellow-400 font-extrabold uppercase tracking-wider flex items-center justify-between gap-2">
                      <span>Văn bằng / Chứng chỉ / File PDF</span>
                      {newTraining.file_name && (
                          <span className="text-emerald-400 text-[10px] font-bold">
                ✓ Đã đính kèm
              </span>
                      )}
                    </label>

                    <div className="flex items-center gap-2 min-w-0">
                      <label className="flex-1 min-w-0 flex items-center justify-center gap-2 px-4 py-2.5 bg-white/10 hover:bg-yellow-400/15 border border-dashed border-yellow-400/50 hover:border-yellow-400 rounded-xl cursor-pointer transition-all text-yellow-300 font-bold uppercase">
                        <Paperclip size={14} className="shrink-0" />
                        <span className="truncate text-[11px]">
                {newTraining.file_name
                    ? newTraining.file_name
                    : "Chọn ảnh hoặc file PDF..."}
              </span>
                        <input
                            type="file"
                            accept="image/*,application/pdf,.pdf"
                            onChange={(e) => handleAttachmentChange(e, "training")}
                            className="hidden"
                        />
                      </label>

                      {newTraining.file_attachment && (
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                                type="button"
                                onClick={() =>
                                    setPreviewAttachment({
                                      url: newTraining.file_attachment,
                                      name: newTraining.file_name,
                                      type: newTraining.file_type,
                                    })
                                }
                                className="p-2.5 bg-yellow-400/20 text-yellow-300 border border-yellow-400/40 rounded-xl hover:bg-yellow-400/30 transition-all active:scale-95"
                                title="Xem trước file"
                            >
                              <Eye size={15} />
                            </button>
                            <button
                                type="button"
                                onClick={() =>
                                    setNewTraining((prev: any) => ({
                                      ...prev,
                                      file_attachment: "",
                                      file_name: "",
                                      file_type: "",
                                    }))
                                }
                                className="p-2.5 bg-red-500/20 text-red-300 border border-red-500/40 rounded-xl hover:bg-red-500/30 transition-all active:scale-95"
                                title="Xóa đính kèm"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                      )}
                    </div>
                  </div>
                </form>

                {/* Footer giống modal cha */}
                <div className="px-5 sm:px-6 py-4 border-t border-white/15 bg-white/[0.05] flex justify-end gap-2.5 shrink-0">
                  <button
                      type="button"
                      onClick={() => setShowAddTraining(false)}
                      className="px-5 py-2.5 bg-white/10 hover:bg-white/20 border border-white/20 text-white rounded-xl text-[11px] tracking-wider uppercase font-bold transition-all active:scale-95"
                  >
                    Hủy
                  </button>
                  <button
                      type="submit"
                      form="training-form"
                      className="px-6 py-2.5 bg-red-600 hover:bg-red-500 text-white rounded-xl text-[11px] tracking-wider uppercase font-black shadow-[0_0_20px_rgba(239,68,68,0.4)] transition-all active:scale-95"
                  >
                    Lưu
                  </button>
                </div>
              </div>
            </div>
        )}

        {showAddPartyHistory && (
            <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-950/55 backdrop-blur-md p-3 sm:p-4 animate-in fade-in duration-200">
              <div className="w-full max-w-lg rounded-2xl sm:rounded-[2rem] bg-[#0d274b]/80 backdrop-blur-2xl backdrop-saturate-150 border border-white/25 shadow-[0_24px_60px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.25)] overflow-hidden flex flex-col max-h-[88vh]">

                {/* Header giống modal cha */}
                <div className="flex justify-between items-center px-5 sm:px-6 py-4 border-b border-white/15 bg-white/[0.06] shrink-0">
                  <h4 className="text-yellow-400 font-black uppercase text-xs sm:text-sm tracking-wider flex items-center gap-2.5 drop-shadow">
                    <span className="w-1 h-5 bg-yellow-400 rounded-full shrink-0" />
                    <span>Thêm quá trình sinh hoạt Đảng thường niên</span>
                  </h4>
                  <button
                      type="button"
                      onClick={() => setShowAddPartyHistory(false)}
                      className="p-2 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 border border-white/15 rounded-full transition-all active:scale-95 shrink-0"
                      title="Đóng"
                  >
                    <X size={16} />
                  </button>
                </div>

                {/* Body — scroll được trên màn hình nhỏ */}
                <form
                    id="party-history-form"
                    onSubmit={handleAddPartyHistory}
                    className="flex-1 min-h-0 overflow-y-auto custom-scrollbar p-5 sm:p-6 space-y-4 text-xs"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="space-y-1.5">
                      <label className="block text-[10px] text-yellow-400 font-extrabold uppercase tracking-wider">
                        Năm sinh hoạt *
                      </label>
                      <input
                          type="number"
                          required
                          value={newPartyHistory.year}
                          onChange={(e) =>
                              setNewPartyHistory({
                                ...newPartyHistory,
                                year: Number(e.target.value),
                              })
                          }
                          className="w-full border border-white/20 bg-white/10 focus:bg-white/15 text-white rounded-xl px-4 py-2.5 outline-none focus:border-yellow-400/80 font-bold shadow-inner transition-all"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-[10px] text-yellow-400 font-extrabold uppercase tracking-wider">
                        Chi bộ / Đơn vị sinh hoạt *
                      </label>
                      <input
                          type="text"
                          required
                          value={newPartyHistory.branch}
                          onChange={(e) =>
                              setNewPartyHistory({
                                ...newPartyHistory,
                                branch: e.target.value,
                              })
                          }
                          className="w-full border border-white/20 bg-white/10 focus:bg-white/15 text-white placeholder-white/50 rounded-xl px-4 py-2.5 outline-none focus:border-yellow-400/80 font-bold shadow-inner transition-all"
                          placeholder="VD: Chi bộ 1..."
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-[10px] text-yellow-400 font-extrabold uppercase tracking-wider">
                      Chức vụ (Đảng / Chính quyền)
                    </label>
                    <input
                        type="text"
                        value={newPartyHistory.position}
                        onChange={(e) =>
                            setNewPartyHistory({
                              ...newPartyHistory,
                              position: e.target.value,
                            })
                        }
                        className="w-full border border-white/20 bg-white/10 focus:bg-white/15 text-white placeholder-white/50 rounded-xl px-4 py-2.5 outline-none focus:border-yellow-400/80 font-bold shadow-inner transition-all"
                        placeholder="VD: Bí thư Chi bộ..."
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-[10px] text-yellow-400 font-extrabold uppercase tracking-wider">
                      Ghi chú thêm
                    </label>
                    <input
                        type="text"
                        value={newPartyHistory.note}
                        onChange={(e) =>
                            setNewPartyHistory({
                              ...newPartyHistory,
                              note: e.target.value,
                            })
                        }
                        className="w-full border border-white/20 bg-white/10 focus:bg-white/15 text-white placeholder-white/50 rounded-xl px-4 py-2.5 outline-none focus:border-yellow-400/80 font-semibold shadow-inner transition-all"
                    />
                  </div>

                  {/* Đính kèm quyết định / minh chứng (Ảnh hoặc PDF) */}
                  <div className="space-y-1.5 pt-1">
                    <label className="text-[10px] text-yellow-400 font-extrabold uppercase tracking-wider flex items-center justify-between gap-2">
                      <span>Quyết định / Minh chứng / File PDF</span>
                      {newPartyHistory.file_name && (
                          <span className="text-emerald-400 text-[10px] font-bold">
                ✓ Đã đính kèm
              </span>
                      )}
                    </label>

                    <div className="flex items-center gap-2 min-w-0">
                      <label className="flex-1 min-w-0 flex items-center justify-center gap-2 px-4 py-2.5 bg-white/10 hover:bg-yellow-400/15 border border-dashed border-yellow-400/50 hover:border-yellow-400 rounded-xl cursor-pointer transition-all text-yellow-300 font-bold uppercase">
                        <Paperclip size={14} className="shrink-0" />
                        <span className="truncate text-[11px]">
                {newPartyHistory.file_name
                    ? newPartyHistory.file_name
                    : "Chọn ảnh hoặc file PDF..."}
              </span>
                        <input
                            type="file"
                            accept="image/*,application/pdf,.pdf"
                            onChange={(e) => handleAttachmentChange(e, "party")}
                            className="hidden"
                        />
                      </label>

                      {newPartyHistory.file_attachment && (
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                                type="button"
                                onClick={() =>
                                    setPreviewAttachment({
                                      url: newPartyHistory.file_attachment,
                                      name: newPartyHistory.file_name,
                                      type: newPartyHistory.file_type,
                                    })
                                }
                                className="p-2.5 bg-yellow-400/20 text-yellow-300 border border-yellow-400/40 rounded-xl hover:bg-yellow-400/30 transition-all active:scale-95"
                                title="Xem trước file"
                            >
                              <Eye size={15} />
                            </button>
                            <button
                                type="button"
                                onClick={() =>
                                    setNewPartyHistory((prev: any) => ({
                                      ...prev,
                                      file_attachment: "",
                                      file_name: "",
                                      file_type: "",
                                    }))
                                }
                                className="p-2.5 bg-red-500/20 text-red-300 border border-red-500/40 rounded-xl hover:bg-red-500/30 transition-all active:scale-95"
                                title="Xóa đính kèm"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                      )}
                    </div>
                  </div>
                </form>

                {/* Footer giống modal cha */}
                <div className="px-5 sm:px-6 py-4 border-t border-white/15 bg-white/[0.05] flex justify-end gap-2.5 shrink-0">
                  <button
                      type="button"
                      onClick={() => setShowAddPartyHistory(false)}
                      className="px-5 py-2.5 bg-white/10 hover:bg-white/20 border border-white/20 text-white rounded-xl text-[11px] tracking-wider uppercase font-bold transition-all active:scale-95"
                  >
                    Hủy
                  </button>
                  <button
                      type="submit"
                      form="party-history-form"
                      className="px-6 py-2.5 bg-red-600 hover:bg-red-500 text-white rounded-xl text-[11px] tracking-wider uppercase font-black shadow-[0_0_20px_rgba(239,68,68,0.4)] transition-all active:scale-95"
                  >
                    Lưu
                  </button>
                </div>
              </div>
            </div>
        )}

        {/* MODAL XEM TRƯỚC TÀI LIỆU MINH CHỨNG (ẢNH HOẶC FILE PDF) */}
        {previewAttachment && (
          <div className="fixed inset-0 z-[300] flex items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-in fade-in duration-200">
            <div className="bg-zinc-900 border border-white/20 rounded-3xl w-full max-w-4xl max-h-[92vh] overflow-hidden flex flex-col shadow-2xl">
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

              <div className="flex-1 overflow-auto p-4 flex items-center justify-center bg-black/60 custom-scrollbar">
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
    </div>
  );
};

const FormSection = ({ title, icon, children }: any) => (
  <div className="space-y-6">
    <div className="flex items-center gap-3 border-l-4 border-yellow-400 pl-4">
      <div className="p-2 bg-yellow-400/20 rounded-lg text-yellow-400 border border-yellow-400/30">
        {icon}
      </div>
      <h4 className="text-sm font-black text-yellow-400 uppercase tracking-widest drop-shadow-md">
        {title}
      </h4>
    </div>
    <div className=" bg-white/5 p-8 rounded-[2.5rem] border border-white/10 shadow-inner">
      {children}
    </div>
  </div>
);

const InputBox = ({
  label,
  value,
  onChange,
  type = "text",
  required = false,
  placeholder = "",
  suggestions = [],
}: any) => {
  const [isOpen, setIsOpen] = useState(false);

  // Hiển thị gợi ý nếu có nhập hoặc khi bấm xổ xuống
  const filteredSuggestions = suggestions.filter(
    (s: string) =>
      !value || s.toLowerCase().includes((value || "").toLowerCase()),
  );

  return (
    <div className="space-y-1.5 relative">
      <label className="text-[9px] font-black text-yellow-400 uppercase tracking-widest ml-1">
        {label}
      </label>

      {suggestions.length > 0 ? (
        <div className="relative group">
          <input
            type="text"
            value={value}
            onChange={(e) => {
              onChange(e.target.value);
              setIsOpen(true);
            }}
            onFocus={() => setIsOpen(true)}
            onBlur={() => setTimeout(() => setIsOpen(false), 250)}
            required={required}
            placeholder={placeholder}
            className=""
          />
          <button
            type="button"
            tabIndex={-1}
            onClick={() => setIsOpen(!isOpen)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-white hover:text-yellow-400 transition-colors p-1"
            title="Xổ danh sách để chọn"
          >
            <ChevronDown
              size={18}
              className={`transition-transform duration-200 ${isOpen ? "rotate-180 text-yellow-400" : ""}`}
            />
          </button>

          {isOpen && filteredSuggestions.length > 0 && (
            <ul className="absolute z-[1000] w-full mt-2 bg-black/95 backdrop-blur-xl border border-yellow-400/50 rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.8)] max-h-56 overflow-y-auto custom-scrollbar py-2">
              {filteredSuggestions.map((s: string) => (
                <li
                  key={s}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    onChange(s);
                    setIsOpen(false);
                  }}
                  className="px-5 py-3 text-sm font-extrabold text-white hover:bg-yellow-400/20 hover:text-yellow-400 cursor-pointer transition-colors flex items-center justify-between"
                >
                  <span>{s}</span>
                  {value === s && (
                    <span className="text-yellow-400 font-black text-xs">
                      ✓ Đã chọn
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : (
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          required={required}
          placeholder={placeholder}
          disabled={
            value === "" && label === "Số thẻ Đảng viên" && type !== "text"
          }
          className="w-full border border-white/20 bg-white/10 text-white rounded-2xl px-5 py-4 text-sm font-bold outline-none focus:border-yellow-400 shadow-inner transition-all"
        />
      )}
    </div>
  );
};

const ManualDateInput = ({ label, value, onChange, required = false }: any) => {
  return (
    <div className="space-y-1.5 group">
      <label className="text-[9px] font-black text-yellow-400 uppercase tracking-widest ml-1">
        {label}
      </label>
      <div className="relative">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          required={required}
          placeholder="dd/mm/yyyy"
          className="w-full border border-white/20 bg-white/10 text-white rounded-2xl px-5 py-4 text-sm font-bold outline-none focus:border-yellow-400 shadow-inner transition-all"
        />
        <div className="absolute right-4 top-1/2 -translate-y-1/2 text-white hover:text-white pointer-events-none transition-colors group-focus-within:text-yellow-400">
          <Calendar size={18} />
        </div>
      </div>
    </div>
  );
};
