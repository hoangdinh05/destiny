/** Gene Keys: chuỗi Kích Hoạt (4 chìa khóa) lấy từ cổng Mặt Trời và Trái Đất của Human Design. */
import { BRANCHES, HOUR_RANGES } from '../core/canchi';
import { toUt } from '../core/calendar';
import { chartUt, longitude, windows, type TimeWindow } from '../core/ephemeris';
import type { BirthInput, SystemResult, ThemeCode } from '../core/types';
import { designTime, gateOf } from './hd';

/** [bóng tối, tặng phẩm, tinh hoa]: từ khóa gốc tiếng Anh và nghĩa tiếng Việt */
export const GENE_KEYS: Record<number, [string, string, string]> = {
  1: ['Hỗn độn (Entropy)', 'Tươi mới (Freshness)', 'Cái đẹp (Beauty)'], 2: ['Lạc hướng (Dislocation)', 'Định hướng (Orientation)', 'Hợp nhất (Unity)'],
  3: ['Hỗn loạn (Chaos)', 'Đổi mới (Innovation)', 'Hồn nhiên (Innocence)'], 4: ['Không khoan dung (Intolerance)', 'Thấu hiểu (Understanding)', 'Tha thứ (Forgiveness)'],
  5: ['Nóng vội (Impatience)', 'Kiên nhẫn (Patience)', 'Phi thời gian (Timelessness)'], 6: ['Xung đột (Conflict)', 'Khéo ngoại giao (Diplomacy)', 'Bình an (Peace)'],
  7: ['Chia rẽ (Division)', 'Dẫn dắt (Guidance)', 'Đức hạnh (Virtue)'], 8: ['Tầm thường (Mediocrity)', 'Phong cách (Style)', 'Tinh tế tuyệt mỹ (Exquisiteness)'],
  9: ['Trì trệ (Inertia)', 'Quyết tâm (Determination)', 'Bất khả chiến bại (Invincibility)'], 10: ['Ám ảnh bản thân (Self-Obsession)', 'Tự nhiên (Naturalness)', 'Hiện hữu (Being)'],
  11: ['Mờ tối (Obscurity)', 'Lý tưởng (Idealism)', 'Ánh sáng (Light)'], 12: ['Hư vinh (Vanity)', 'Tinh tế phân định (Discrimination)', 'Thuần khiết (Purity)'],
  13: ['Bất hòa (Discord)', 'Sáng suốt (Discernment)', 'Đồng cảm (Empathy)'], 14: ['Thỏa hiệp (Compromise)', 'Năng lực (Competence)', 'Dồi dào (Bounteousness)'],
  15: ['Tẻ nhạt (Dullness)', 'Sức hút (Magnetism)', 'Nở rộ (Florescence)'], 16: ['Thờ ơ (Indifference)', 'Đa tài (Versatility)', 'Tinh thông (Mastery)'],
  17: ['Định kiến (Opinion)', 'Nhìn xa (Far-Sightedness)', 'Toàn tri (Omniscience)'], 18: ['Phán xét (Judgement)', 'Chính trực (Integrity)', 'Hoàn hảo (Perfection)'],
  19: ['Lệ thuộc (Co-Dependence)', 'Nhạy cảm (Sensitivity)', 'Hy sinh (Sacrifice)'], 20: ['Hời hợt (Superficiality)', 'Tự tin (Self-Assurance)', 'Hiện diện (Presence)'],
  21: ['Kiểm soát (Control)', 'Uy tín (Authority)', 'Dũng cảm (Valour)'], 22: ['Bất kính (Dishonour)', 'Nhã nhặn (Graciousness)', 'Ân điển (Grace)'],
  23: ['Phức tạp (Complexity)', 'Giản dị (Simplicity)', 'Tinh túy (Quintessence)'], 24: ['Nghiện ngập (Addiction)', 'Sáng chế (Invention)', 'Tĩnh lặng (Silence)'],
  25: ['Co thắt (Constriction)', 'Chấp nhận (Acceptance)', 'Tình yêu phổ quát (Universal Love)'], 26: ['Kiêu hãnh (Pride)', 'Khéo léo (Artfulness)', 'Vô hình (Invisibility)'],
  27: ['Ích kỷ (Selfishness)', 'Vị tha (Altruism)', 'Quên mình (Selflessness)'], 28: ['Vô định (Purposelessness)', 'Trọn vẹn (Totality)', 'Bất tử (Immortality)'],
  29: ['Nửa vời (Half-Heartedness)', 'Cam kết (Commitment)', 'Tận hiến (Devotion)'], 30: ['Ham muốn (Desire)', 'Nhẹ nhõm (Lightness)', 'Hân hoan (Rapture)'],
  31: ['Ngạo mạn (Arrogance)', 'Lãnh đạo (Leadership)', 'Khiêm nhường (Humility)'], 32: ['Sợ thất bại (Failure)', 'Gìn giữ (Preservation)', 'Tôn kính (Veneration)'],
  33: ['Lãng quên (Forgetting)', 'Chánh niệm (Mindfulness)', 'Khải thị (Revelation)'], 34: ['Cưỡng ép (Force)', 'Sức mạnh (Strength)', 'Uy nghi (Majesty)'],
  35: ['Đói khát trải nghiệm (Hunger)', 'Phiêu lưu (Adventure)', 'Vô biên (Boundlessness)'], 36: ['Xáo động (Turbulence)', 'Nhân ái (Humanity)', 'Từ bi (Compassion)'],
  37: ['Yếu đuối (Weakness)', 'Bình đẳng (Equality)', 'Dịu dàng (Tenderness)'], 38: ['Vật lộn (Struggle)', 'Bền bỉ (Perseverance)', 'Danh dự (Honour)'],
  39: ['Khiêu khích (Provocation)', 'Năng động (Dynamism)', 'Giải phóng (Liberation)'], 40: ['Kiệt sức (Exhaustion)', 'Kiên quyết (Resolve)', 'Ý chí thiêng (Divine Will)'],
  41: ['Mộng tưởng (Fantasy)', 'Đón đợi (Anticipation)', 'Tỏa phát (Emanation)'], 42: ['Kỳ vọng (Expectation)', 'Buông xả (Detachment)', 'Hoan ca (Celebration)'],
  43: ['Bỏ ngoài tai (Deafness)', 'Thấu suốt (Insight)', 'Bừng ngộ (Epiphany)'], 44: ['Can thiệp (Interference)', 'Đồng đội (Teamwork)', 'Đồng trị (Synarchy)'],
  45: ['Thống trị (Dominance)', 'Cộng lực (Synergy)', 'Hiệp thông (Communion)'], 46: ['Nghiêm trọng hóa (Seriousness)', 'Vui thích (Delight)', 'Ngất ngây (Ecstasy)'],
  47: ['Đè nén (Oppression)', 'Chuyển hóa (Transmutation)', 'Biến hình (Transfiguration)'], 48: ['Thấy mình thiếu (Inadequacy)', 'Tháo vát (Resourcefulness)', 'Minh triết (Wisdom)'],
  49: ['Phản ứng (Reaction)', 'Cách mạng (Revolution)', 'Tái sinh (Rebirth)'], 50: ['Mục ruỗng (Corruption)', 'Cân bằng (Equilibrium)', 'Hài hòa (Harmony)'],
  51: ['Kích động (Agitation)', 'Khởi xướng (Initiative)', 'Thức tỉnh (Awakening)'], 52: ['Căng thẳng (Stress)', 'Kiềm chế (Restraint)', 'Tĩnh tại (Stillness)'],
  53: ['Non nớt (Immaturity)', 'Mở rộng (Expansion)', 'Siêu dồi dào (Superabundance)'], 54: ['Tham lam (Greed)', 'Khát vọng (Aspiration)', 'Thăng tiến (Ascension)'],
  55: ['Tâm thế nạn nhân (Victimisation)', 'Tự do (Freedom)', 'Tự do trọn vẹn (Freedom)'], 56: ['Xao lãng (Distraction)', 'Làm giàu trải nghiệm (Enrichment)', 'Say mê (Intoxication)'],
  57: ['Bất an (Unease)', 'Trực giác (Intuition)', 'Trong sáng (Clarity)'], 58: ['Bất mãn (Dissatisfaction)', 'Sức sống (Vitality)', 'Phúc lạc (Bliss)'],
  59: ['Không thành thật (Dishonesty)', 'Thân mật (Intimacy)', 'Trong suốt (Transparency)'], 60: ['Giới hạn (Limitation)', 'Thực tế (Realism)', 'Công lý (Justice)'],
  61: ['Nhiễu tâm (Psychosis)', 'Cảm hứng (Inspiration)', 'Thiêng liêng (Sanctity)'], 62: ['Duy lý (Intellect)', 'Chính xác (Precision)', 'Không tì vết (Impeccability)'],
  63: ['Nghi ngờ (Doubt)', 'Tìm hỏi (Inquiry)', 'Chân lý (Truth)'], 64: ['Bối rối (Confusion)', 'Tưởng tượng (Imagination)', 'Khai sáng (Illumination)'],
};
const THEMES_BY_GATE: Record<ThemeCode, number[]> = {
  nuoi_duong: [27, 36, 37, 50, 25, 19], tri_thuc: [4, 11, 17, 43, 47, 48, 62, 63, 64, 23], tu_chu: [10, 34, 38, 51, 20, 28, 55], ky_luat: [5, 9, 18, 32, 40, 52, 60, 53, 29],
  sang_tao: [1, 8, 12, 16, 22, 56, 24, 58], tai_loc: [14, 21, 26, 45, 54], ket_noi: [6, 13, 44, 59, 15], thay_doi: [3, 35, 42, 49, 39, 41, 30], lanh_dao: [7, 31, 33], noi_tam: [2, 46, 57, 61],
};
const themeOf = (g: number) => (Object.keys(THEMES_BY_GATE) as ThemeCode[]).find(t => THEMES_BY_GATE[t].includes(g))!;
const ROLES = ['Công việc đời (Mặt Trời ý thức)', 'Tiến hóa (Trái Đất ý thức)', 'Tỏa sáng (Mặt Trời vô thức)', 'Mục đích (Trái Đất vô thức)'];

export interface GeneKey { role: string; key: number; line: number | null; shadow: string; gift: string; siddhi: string }
export interface GenekeysFacts { keys: (GeneKey | { role: string; key: null; options: number[] })[]; windows: TimeWindow<string>[] }

export function computeGenekeys(input: BirthInput): SystemResult<GenekeysFacts, { keys: string }> {
  const four = (t: number) => { const s = longitude('sun', t), d = longitude('sun', designTime(t)); return [s, s + 180, d, d + 180].map(gateOf); };
  const known = input.time !== null, base = four(chartUt(input));
  const spans = known ? [] : windows(input, t => four(t).map(x => `${x.gate}.${x.line}`));
  const facts: GenekeysFacts = {
    keys: ROLES.map((role, i) => {
      const seen = known ? [`${base[i].gate}.${base[i].line}`] : spans.map(w => w.value[i]), gates = [...new Set(seen.map(x => Number(x.split('.')[0])))];
      if (gates.length > 1) return { role, key: null, options: gates };
      const [shadow, gift, siddhi] = GENE_KEYS[gates[0]];
      return { role, key: gates[0], line: new Set(seen).size === 1 ? base[i].line : null, shadow, gift, siddhi };
    }),
    windows: spans.map(w => ({ ...w, value: w.value.join(' ') })),
  };
  const certain = facts.keys.every(k => k.key !== null);
  return {
    system: 'genekeys', facts, confidence: certain ? 'certain' : 'likely', hourDependent: certain ? ['hào của từng chìa khóa'] : ['một số chìa khóa đổi theo giờ'],
    scenarios: known ? [] : BRANCHES.map((_, branch) => ({ branch, hourRange: HOUR_RANGES[branch], patch: { keys: four(toUt(input, branch * 2, 0, input.tz)).map(x => `${x.gate}.${x.line}`).join(' ') } })),
    themes: [...new Set(facts.keys.flatMap(k => (k.key === null ? [] : [themeOf(k.key)])))], timeline: [],
  };
}
