/** Kiểu dữ liệu dùng chung cho engine mệnh lý 13 hệ (xem docs/menhly.md). */

export type Gender = 'M' | 'F';
export type Element = 'Mộc' | 'Hỏa' | 'Thổ' | 'Kim' | 'Thủy';
export type Confidence = 'certain' | 'likely' | 'needs_hour';

/** Trường phái Tử Vi: `viet` (Việt Nam, mặc định) hoặc `nghe` (Nghê Hải Hạ) */
export type TuviSchool = 'viet' | 'nghe';
/** Mô tả khuôn mặt, bàn tay do người dùng chọn: mã nét → mã lựa chọn (xem systems/nhantuong.ts) */
export type FaceInput = Record<string, string>;

export interface Place { name: string; lat: number; lon: number }

export interface RawInput {
  name: string;
  /** 'M' | 'F', hoặc 'nam' | 'nữ' */
  gender: string;
  /** YYYY-MM-DD, theo lịch ghi ở `calendar` */
  dob: string;
  /** Mặc định 'solar' (dương lịch) */
  calendar?: 'solar' | 'lunar';
  /** Chỉ dùng với âm lịch: sinh vào tháng nhuận */
  leapMonth?: boolean;
  /** HH:MM theo đồng hồ địa phương; bỏ trống = không biết giờ sinh */
  birthTime?: string | null;
  /** Tên tỉnh/thành Việt Nam, hoặc tọa độ cụ thể */
  place?: string | Place | null;
  /** Múi giờ của đồng hồ lúc sinh, tính bằng giờ. Mặc định +7. */
  tz?: number;
  /** YYYY-MM-DD, mặc định hôm nay */
  asOf?: string;
  /** true = lập trụ giờ theo giờ mặt trời thật; mặc định dùng giờ đồng hồ. Cần có tọa độ nơi sinh. */
  trueSolarTime?: boolean;
  tuviSchool?: TuviSchool;
  face?: FaceInput | null;
}

export interface BirthInput {
  name: string;
  gender: Gender;
  year: number; month: number; day: number;
  /** null = không biết giờ sinh */
  time: { hour: number; minute: number } | null;
  /** Chi giờ dùng để lập lá số; null = không biết giờ */
  hourBranch: number | null;
  /** Ngày dùng để lập trụ ngày: từ 23:00 đã tính sang ngày hôm sau */
  pillarDay: { year: number; month: number; day: number };
  place: Place | null;
  tz: number;
  asOf: { year: number; month: number; day: number };
  tuviSchool: TuviSchool;
  face: FaceInput | null;
  /** Điều người đọc cần biết về dữ liệu đầu vào (gần ranh giới giờ, múi giờ cũ...) */
  warnings: string[];
}

/** Số năm mỗi hệ tính vận, kể từ năm đang xem */
export const YEARS_AHEAD = 20;
export interface TimelineEntry { year: number; /** 1–5 */ score: number; note: string }
export interface Scenario<P> { branch: number; hourRange: string; patch: P }

export interface SystemResult<F, P = never> {
  system: string;
  facts: F;
  confidence: Confidence;
  /** Tên các mục phụ thuộc giờ sinh */
  hourDependent: string[];
  /** 12 kịch bản, chỉ có khi thiếu giờ sinh */
  scenarios: Scenario<P>[];
  themes: ThemeCode[];
  timeline: TimelineEntry[];
}

/** Danh mục mã chủ đề cố định: các hệ phải dùng chung thì mới đếm đồng thuận được. */
export const THEMES = {
  nuoi_duong: 'Nuôi dưỡng, chăm lo',
  tri_thuc: 'Tri thức, học hỏi',
  tu_chu: 'Tự chủ, độc lập',
  ky_luat: 'Kỷ luật, trách nhiệm',
  sang_tao: 'Sáng tạo, biểu đạt',
  tai_loc: 'Tiền bạc, quản lý nguồn lực',
  ket_noi: 'Kết nối, hợp tác',
  thay_doi: 'Thay đổi, tự do',
  lanh_dao: 'Lãnh đạo, uy quyền',
  noi_tam: 'Nội tâm, chiều sâu tinh thần',
} as const;
export type ThemeCode = keyof typeof THEMES;
/** Chủ đề của 12 cung hoàng đạo, từ Bạch Dương */
export const SIGN_THEMES: ThemeCode[] = ['tu_chu', 'tai_loc', 'tri_thuc', 'nuoi_duong', 'sang_tao', 'ky_luat', 'ket_noi', 'noi_tam', 'thay_doi', 'ky_luat', 'thay_doi', 'noi_tam'];

/** Lỗi do dữ liệu nhập; lời nhắn viết cho người dùng đọc. */
export class InputError extends Error {}
