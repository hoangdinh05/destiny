/** Kiểu dữ liệu trao đổi giữa API và giao diện. Tệp này không kéo theo mã máy chủ. */
export interface DayCard { name: string; weekday: string; day: number; month: number; year: number; lunar: string; pillars: string; time: string | null }
/** Một mục lớn của báo cáo. `part` là số thứ tự phần (1–16), null với các mục phụ như Tổng quan. */
export interface Section { part: number | null; label: string; html: string }
export interface PalaceView {
  name: string; branch: number; stem: string; about: string; isBody: boolean; /** đại hạn đang đi */ current: boolean;
  major: { name: string; bright: string | null; hoa: string | null }[]; minor: string[]; others: string[]; borrowed: string[] | null;
  ages: string; years: string; reading: string;
}
export interface ChartView { cuc: string; yearName: string; lifeRuler: string; bodyRuler: string; bodyIn: string; palaces: PalaceView[] }
export interface ReportView { title: string; subtitle: string; fileName: string; sections: Section[]; warnings: string[]; cards: DayCard[]; /** chỉ có khi xem một người và biết giờ sinh */ chart: ChartView | null; /** số người mới còn xem được hôm nay, null khi không giới hạn */ left?: number | null }
export interface CompatView extends ReportView { percent: number; low: number; high: number; label: string }
