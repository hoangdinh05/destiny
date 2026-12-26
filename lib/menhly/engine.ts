/** Điểm vào chung cho CLI và web: một đầu vào, kết quả của mọi hệ. Chỉ chạy phía máy chủ (Node) vì dùng sweph. */
import { solarToLunar, type LunarDate } from './core/calendar';
import { parseInput } from './core/input';
import type { BirthInput, RawInput } from './core/types';
import { computeBattu } from './systems/battu';
import { computeCuutinh } from './systems/cuutinh';
import { computeDich } from './systems/dich';
import { computeGenekeys } from './systems/genekeys';
import { computeHd } from './systems/hd';
import { computeKymon } from './systems/kymon';
import { computeMaya } from './systems/maya';
import { computeNhantuong } from './systems/nhantuong';
import { computeTay } from './systems/tay';
import { computeThanso } from './systems/thanso';
import { computeThatchinh } from './systems/thatchinh';
import { computeTuvi } from './systems/tuvi';
import { computeVeda } from './systems/veda';

/** 13 hệ theo đúng thứ tự Phần 1–13 của báo cáo */
export const SYSTEMS = ['battu', 'tuvi', 'tay', 'veda', 'nhantuong', 'thanso', 'hd', 'dich', 'kymon', 'genekeys', 'cuutinh', 'maya', 'thatchinh'] as const;
export type SystemKey = (typeof SYSTEMS)[number];
export const SYSTEM_NAMES: Record<SystemKey, string> = {
  battu: 'Bát Tự', tuvi: 'Tử Vi', tay: 'Chiêm tinh Tây', veda: 'Vệ Đà', nhantuong: 'Nhân tướng', thanso: 'Thần số', hd: 'Human Design', dich: 'Kinh Dịch',
  kymon: 'Kỳ Môn', genekeys: 'Gene Keys', cuutinh: 'Cửu Tinh', maya: 'Maya', thatchinh: 'Thất Chính Tứ Dư',
};

export interface MenhlyResult {
  input: BirthInput;
  /** Âm lịch Việt Nam của ngày lập lá số */
  lunar: LunarDate;
  battu: ReturnType<typeof computeBattu>;
  tuvi: ReturnType<typeof computeTuvi>;
  tay: ReturnType<typeof computeTay>;
  veda: ReturnType<typeof computeVeda>;
  nhantuong: ReturnType<typeof computeNhantuong>;
  thanso: ReturnType<typeof computeThanso>;
  hd: ReturnType<typeof computeHd>;
  dich: ReturnType<typeof computeDich>;
  kymon: ReturnType<typeof computeKymon>;
  genekeys: ReturnType<typeof computeGenekeys>;
  cuutinh: ReturnType<typeof computeCuutinh>;
  maya: ReturnType<typeof computeMaya>;
  thatchinh: ReturnType<typeof computeThatchinh>;
}

export function computeMenhly(raw: RawInput, now?: Date): MenhlyResult {
  const input = parseInput(raw, now);
  return {
    input, lunar: solarToLunar(input.pillarDay, 7),
    battu: computeBattu(input), tuvi: computeTuvi(input), tay: computeTay(input), veda: computeVeda(input), nhantuong: computeNhantuong(input),
    thanso: computeThanso(input), hd: computeHd(input), dich: computeDich(input), kymon: computeKymon(input), genekeys: computeGenekeys(input),
    cuutinh: computeCuutinh(input), maya: computeMaya(input), thatchinh: computeThatchinh(input),
  };
}
