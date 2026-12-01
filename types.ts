export enum Classification {
  TOT = 'Tốt',
  KHA = 'Khá',
  TRUNG_BINH = 'Trung bình',
  YEU = 'Yếu'
}

export enum PartyClassification {
  XUAT_SAC = 'Hoàn thành xuất sắc nhiệm vụ',
  TOT = 'Hoàn thành tốt nhiệm vụ',
  HOAN_THANH = 'Hoàn thành nhiệm vụ',
  KHONG_HOAN_THANH = 'Không hoàn thành nhiệm vụ'
}

export enum OfficerClassification {
  XUAT_SAC = 'Hoàn thành xuất sắc nhiệm vụ',
  TOT = 'Hoàn thành tốt nhiệm vụ',
  HOAN_THANH = 'Hoàn thành nhiệm vụ',
  KHONG_HOAN_THANH = 'Không hoàn thành nhiệm vụ'
}

export enum QncnClassification {
  XUAT_SAC = 'Hoàn thành xuất sắc nhiệm vụ',
  TOT = 'Hoàn thành tốt nhiệm vụ',
  HOAN_THANH = 'Hoàn thành nhiệm vụ',
  KHONG_HOAN_THANH = 'Không hoàn thành nhiệm vụ'
}

export enum HsqcsClassification {
  XUAT_SAC = 'Hoàn thành xuất sắc nhiệm vụ',
  TOT = 'Hoàn thành tốt nhiệm vụ',
  HOAN_THANH = 'Hoàn thành nhiệm vụ',
  KHONG_HOAN_THANH = 'Không hoàn thành nhiệm vụ'
}

export enum SoldierCategory {
  SY_QUAN = 'Sỹ quan',
  QNCN = 'QNCN',
  HSQ_CS = 'HSQ-CS',
  CNV_QP = 'CNV & LĐHĐ'
}

export interface Soldier {
  id: string;
  service_id: string;
  fullname_birth: string;
  fullname_used?: string;
  unit: string;
  che_do: SoldierCategory;
  isDemobilized?: boolean;
  photo?: string;
  id_card_num?: string;
  citizen_id?: string;
  health_ins_num?: string;
  dob?: string;
  rank?: string;
  rank_date?: string;
  id_card_date?: string;
  position?: string;
  position_date?: string;
  cnqs?: string;
  tech_level?: string;
  health_class?: string;
  enlist_date?: string;
  discharge_date?: string;
  reenlist_date?: string;
  to_qncn_date?: string;
  to_cnv_date?: string;
  salary_group?: string;
  salary_grade?: string;
  
  // --- THÔNG TIN ĐOÀN ---
  youth_union_date?: string;
  youth_union_position?: string; // Đã bổ sung: Chức vụ Đoàn
  youth_union_place?: string;    // Đã bổ sung: Sinh hoạt Đoàn tại (Chi đoàn)
  
  // --- THÔNG TIN ĐẢNG ---
  party_date?: string;
  party_official_date?: string;
  party_position?: string;
  party_card_number?: string;
  party_card_not_issued?: boolean; 
  party_badge?: string;            
  party_reward_discipline?: string; 
  party_activity_place?: string;
  
  family_background?: string;
  personal_background?: string;
  gender?: string;
  party_exempted?: boolean;
  occupation?: string;
  edu_general?: string;
  edu_professional?: string;
  edu_political?: string;
  party_transfer_status?: 'Nội bộ' | 'Chuyển đến' | 'Chuyển đi'; 
  party_transfer_date?: string;
  ethnicity?: string;
  religion?: string;
  education?: string;
  language?: string;
  health?: string;
  disability?: string;
  reward?: string;
  discipline?: string;
  school_name?: string;
  school_level?: string;
  school_major?: string;
  school_time?: string;
  native_place?: string;
  birth_place?: string;
  residence?: string;
  emergency_contact?: string;
  father_name?: string;
  mother_name?: string;
  spouse_name?: string;
  children_count?: string;
  note?: string;

  // --- TRƯỜNG MỚI BỔ SUNG ---
  citizen_id_date?: string;
  citizen_id_place?: string;
  citizen_id_expiry?: string;
  dien_quan_ly?: string;
  dien_bo_tri?: string;
  blood_group?: string;
  birth_place_detail?: string;
  reward_history?: RewardHistory[];
  discipline_history?: DisciplineHistory[];
  training_history?: TrainingHistory[];
  party_history?: PartyHistory[];
}

export interface PartyHistory {
  id: string;
  year: number;
  branch?: string;
  position?: string;
  note?: string;
  file_attachment?: string;
  file_name?: string;
  file_type?: string;
}

export interface RewardHistory {
  id: string;
  year: number;
  decision_number?: string;
  type_cq?: string;
  level_cq?: string;
  type_party?: string;
  level_party?: string;
  content?: string;
  file_attachment?: string;
  file_name?: string;
  file_type?: string;
}

export interface DisciplineHistory {
  id: string;
  year: number;
  decision_number?: string;
  type_cq?: string;
  level_cq?: string;
  type_party?: string;
  level_party?: string;
  violation_content?: string;
  note?: string;
  file_attachment?: string;
  file_name?: string;
  file_type?: string;
}

export interface TrainingHistory {
  id: string;
  school_name?: string;
  degree_level?: string;
  major?: string;
  duration?: string;
  file_attachment?: string;
  file_name?: string;
  file_type?: string;
}


export type EvalPeriodType = 'week' | 'month' | 'quarter' | 'half_year' | 'year';

export interface Evaluation {
  service_id: string;
  year: number;
  period_type: EvalPeriodType; 
  period_value: number; 
  month?: number; 
  classification?: Classification;
  flags?: Record<string, boolean>;
  reason_detail?: string;
}

export interface PartyEvaluation {
  service_id: string;
  year: number;
  period_type: EvalPeriodType; 
  period_value: number; 
  month?: number; 
  classification: PartyClassification;
  reason_detail?: string;
}

export interface OfficerEvaluation {
  service_id: string;
  year: number;
  period_type: EvalPeriodType; 
  period_value: number; 
  month?: number; 
  classification: OfficerClassification;
  reason_detail?: string;
}

export interface QncnEvaluation {
  service_id: string;
  year: number;
  period_type: EvalPeriodType; 
  period_value: number; 
  month?: number; 
  classification: QncnClassification;
  reason_detail?: string;
}

export interface HsqcsEvaluation {
  service_id: string;
  year: number;
  period_type: EvalPeriodType; 
  period_value: number; 
  month?: number; 
  classification: HsqcsClassification;
  reason_detail?: string;
}

export interface StudyScores {
  ban_sung: string;
  chien_thuat: string;
  dieu_lenh: string;
  giao_duc_chinh_tri: string;
  hau_can_ky_thuat: string;
  mon_khac: string;
}

export interface StudyEvaluation {
  service_id: string;
  year: number;
  period_type: EvalPeriodType; 
  period_value: number; 
  month?: number; 
  scores: StudyScores;
  classification: Classification;
  note?: string;
}

export interface PartyProfileAddition {
  id: string;
  soldier_id: string;
  year: number;
  so_ll?: string;
  so_tdv?: string;
  so_hieu_sq?: string;
  ten_goi_khac?: string;
  noi_o?: string;
  nghe_nghiep_don_vi?: string;
  cap_bac_chuc_vu_dang?: string;
  cap_bac_chuc_vu_chinh_quyen?: string;
  cap_bac_chuc_vu_doan_the?: string;
  cap_bac_chuc_vu_doanh_nghiep?: string;
  trinh_do_pho_thong?: string;
  trinh_do_chuyen_mon?: string;
  hoc_vi?: string;
  hoc_ham?: string;
  ly_luan_chinh_tri?: string;
  ngoai_ngu?: string;
  suc_khoe_thuong_tat?: string;
  yeu_to_nuoc_ngoai?: string;
  khen_thuong?: string;
  ky_luat?: string;
  gia_dinh_cha_de?: string;
  gia_dinh_me_de?: string;
  gia_dinh_cha_vo_chong?: string;
  gia_dinh_me_vo_chong?: string;
  gia_dinh_vo_chong?: string;
  gia_dinh_con?: string;
  kinh_te_thu_nhap_ho_gia_dinh?: string;
  kinh_te_binh_quan_dau_nguoi?: string;
  kinh_te_nha_o?: string;
  kinh_te_dat_o?: string;
  kinh_te_hoat_dong?: string;
  kinh_te_tai_san_moi_ten?: string;
  kinh_te_tai_san_moi_gia_tri?: string;
  mien_sinh_hoat_dang_ngay?: string;
  danh_gia_can_bo?: string;
  danh_gia_dang_vien?: string;
  nguyen_vong?: string;
  dia_diem_ky?: string;
  ngay_ky?: string;
  nguoi_khai?: string;
  bi_thu_cap_uy?: string;
}

// --- KHAI BÁO KIẾN TRÚC MẠNG LAN VÀ ELECTRON API ---
export interface NetworkConfig {
  mode: 'HOST' | 'CLIENT';
  hostPort: number;
  serverUrl: string;
  isRunning?: boolean;
  ipAddresses?: string[];
  serverUrls?: string[];
}

export interface NetworkHealthInfo {
  status: string;
  serverName?: string;
  version?: string;
  timestamp?: string;
  uptime?: number;
  hasAdmin?: boolean;
  accountsCount?: number;
  port?: number;
}

export interface TestConnectionResult {
  success: boolean;
  latencyMs?: number;
  serverInfo?: NetworkHealthInfo;
  message?: string;
}

export interface ElectronAPI {
  isElectron?: boolean;
  getNetworkConfig: () => Promise<NetworkConfig>;
  setNetworkConfig: (config: Partial<NetworkConfig>) => Promise<{ success: boolean; config?: NetworkConfig; message?: string }>;
  testConnection: (serverUrl: string) => Promise<TestConnectionResult>;
  getNetworkInfo: () => Promise<any>;
  loadDatabase: () => Promise<{ success: boolean; mode?: 'HOST' | 'CLIENT'; data?: any; message?: string }>;
  saveDatabase: (payload: any) => Promise<{ success: boolean; mode?: 'HOST' | 'CLIENT'; message?: string; updatedAt?: string }>;
  login: (credentials: { username: string; password: string }) => Promise<any>;
  register: (userData: any) => Promise<any>;
  focusWindow?: () => Promise<boolean>;
  onNetworkConfigChanged?: (callback: (config: NetworkConfig) => void) => () => void;
}

declare global {
  interface Window {
    electronAPI?: ElectronAPI;
  }
}