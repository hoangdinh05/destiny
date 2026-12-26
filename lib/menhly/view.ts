/** Kiểu dữ liệu trao đổi giữa API và giao diện. Tệp này không kéo theo mã máy chủ. */
export interface DayCard { name: string; weekday: string; day: number; month: number; year: number; lunar: string; pillars: string; time: string | null }
export interface ReportView { title: string; subtitle: string; fileName: string; html: string; toc: string[]; warnings: string[]; cards: DayCard[] }
export interface CompatView extends ReportView { percent: number; low: number; high: number; label: string }
