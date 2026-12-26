/** Chuẩn hóa và kiểm tra dữ liệu người dùng nhập. */
import { pillarDayOffset, solarTime } from './solar-time';
import { BRANCHES } from './canchi';
import { formatLocal, fromJdn, hourBranch, jdn, isValidDate, lunarToSolar, surroundingTerms, toUt, type Ymd } from './calendar';
import { InputError, type BirthInput, type Gender, type Place, type RawInput } from './types';

/** Tọa độ trung tâm (làm tròn 2 chữ số thập phân), đủ cho cung Mọc và giờ mặt trời thật. */
const PLACES: Record<string, [number, number]> = {
  'Hà Nội': [21.03, 105.85], 'Hải Phòng': [20.86, 106.68], 'Thành phố Hồ Chí Minh': [10.78, 106.70], 'Đà Nẵng': [16.07, 108.22],
  'Cần Thơ': [10.03, 105.78], 'Huế': [16.46, 107.59], 'Bắc Ninh': [21.19, 106.08], 'Bắc Giang': [21.27, 106.19],
  'Hải Dương': [20.94, 106.33], 'Hưng Yên': [20.65, 106.06], 'Thái Bình': [20.45, 106.34], 'Nam Định': [20.42, 106.17],
  'Ninh Bình': [20.25, 105.97], 'Hà Nam': [20.54, 105.91], 'Vĩnh Phúc': [21.31, 105.60], 'Phú Thọ': [21.32, 105.40],
  'Thái Nguyên': [21.59, 105.84], 'Quảng Ninh': [20.95, 107.08], 'Lạng Sơn': [21.85, 106.76], 'Lào Cai': [22.48, 103.97],
  'Yên Bái': [21.70, 104.87], 'Sơn La': [21.33, 103.91], 'Điện Biên': [21.39, 103.02], 'Hòa Bình': [20.82, 105.34],
  'Thanh Hóa': [19.81, 105.78], 'Nghệ An': [18.67, 105.69], 'Hà Tĩnh': [18.34, 105.91], 'Quảng Bình': [17.48, 106.60],
  'Quảng Trị': [16.82, 107.10], 'Quảng Nam': [15.57, 108.47], 'Quảng Ngãi': [15.12, 108.80], 'Bình Định': [13.78, 109.22],
  'Phú Yên': [13.09, 109.31], 'Khánh Hòa': [12.24, 109.19], 'Lâm Đồng': [11.94, 108.44], 'Đắk Lắk': [12.67, 108.04],
  'Gia Lai': [13.98, 108.00], 'Kon Tum': [14.35, 108.00], 'Bình Thuận': [10.93, 108.10], 'Đồng Nai': [10.95, 106.82],
  'Bình Dương': [10.98, 106.65], 'Bà Rịa - Vũng Tàu': [10.35, 107.08], 'Tây Ninh': [11.31, 106.10], 'Long An': [10.54, 106.41],
  'Tiền Giang': [10.36, 106.36], 'An Giang': [10.39, 105.44], 'Kiên Giang': [10.01, 105.08], 'Cà Mau': [9.18, 105.15],
};
const ALIASES: Record<string, string> = { 'ho chi minh': 'Thành phố Hồ Chí Minh', 'tp hcm': 'Thành phố Hồ Chí Minh', 'tphcm': 'Thành phố Hồ Chí Minh', 'sai gon': 'Thành phố Hồ Chí Minh', 'thua thien hue': 'Huế', 'vung tau': 'Bà Rịa - Vũng Tàu' };

/** Bỏ dấu tiếng Việt, Đ → D. */
export const stripDiacritics = (s: string): string =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D');
const key = (s: string) => stripDiacritics(s).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

export const PLACE_NAMES = Object.keys(PLACES);
export function findPlace(name: string): Place | null {
  const k = key(name);
  const hit = ALIASES[k] ?? Object.keys(PLACES).find(p => key(p) === k);
  return hit ? { name: hit, lat: PLACES[hit][0], lon: PLACES[hit][1] } : null;
}

function parseDate(text: string, label: string): Ymd {
  const m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(text.trim());
  const d = m && { year: +m[1], month: +m[2], day: +m[3] };
  if (!d || !isValidDate(d)) throw new InputError(`${label} không hợp lệ: "${text}" (cần dạng YYYY-MM-DD)`);
  return d;
}
/** Ngày sinh âm lịch → dương lịch. Ngày âm hiểu theo tờ lịch, tức đổi ngày lúc 0 giờ. */
function parseLunar(text: string, leap: boolean, warnings: string[]): Ymd {
  const m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(text.trim());
  if (!m) throw new InputError(`Ngày sinh âm lịch không hợp lệ: "${text}" (cần dạng YYYY-MM-DD)`);
  const l = { year: +m[1], month: +m[2], day: +m[3], leap }, d = lunarToSolar(l);
  if (!d) {
    if (leap && !lunarToSolar({ ...l, day: 1 })) throw new InputError(`Năm âm lịch ${l.year} không có tháng ${l.month} nhuận`);
    throw new InputError(`Không có ngày ${l.day} tháng ${l.month}${leap ? ' nhuận' : ''} năm ${l.year} âm lịch${l.day === 30 ? ' (tháng này chỉ có 29 ngày)' : ''}`);
  }
  const old = d.year < 1976 ? lunarToSolar(l, 8) : d;
  if (!old || jdn(old) !== jdn(d)) warnings.push(`Lịch in trước 1976 có nơi tính theo múi giờ +8, nên ngày âm này có thể ứng với ngày dương khác. Đang dùng ${d.day}/${d.month}/${d.year}; nếu biết ngày dương trên giấy khai sinh, hãy nhập ngày đó.`);
  return d;
}
function parseGender(text: string): Gender {
  const k = key(text ?? '');
  if (['m', 'nam', 'male'].includes(k)) return 'M';
  if (['f', 'nu', 'female'].includes(k)) return 'F';
  throw new InputError(`Giới tính không hợp lệ: "${text}" (nam hoặc nữ)`);
}

export function parseInput(raw: RawInput, now = new Date()): BirthInput {
  const name = (raw.name ?? '').normalize('NFC').trim().replace(/\s+/g, ' ');
  if (!/[a-z]/i.test(stripDiacritics(name))) throw new InputError('Thiếu họ tên');
  if (raw.calendar !== undefined && raw.calendar !== 'solar' && raw.calendar !== 'lunar') throw new InputError(`Loại lịch không hợp lệ: ${raw.calendar} (chọn solar hoặc lunar)`);
  const warnings: string[] = [];
  const dob = raw.calendar === 'lunar' ? parseLunar(raw.dob, raw.leapMonth === true, warnings) : parseDate(raw.dob, 'Ngày sinh');
  if (dob.year < 1900 || dob.year > 2100) throw new InputError('Chỉ hỗ trợ năm sinh từ 1900 đến 2100');

  let time: BirthInput['time'] = null;
  if (raw.birthTime != null && raw.birthTime.trim() !== '') {
    const m = /^(\d{1,2}):(\d{2})$/.exec(raw.birthTime.trim());
    if (!m || +m[1] > 23 || +m[2] > 59) throw new InputError(`Giờ sinh không hợp lệ: "${raw.birthTime}" (cần dạng HH:MM)`);
    time = { hour: +m[1], minute: +m[2] };
  }
  const tz = raw.tz ?? 7;
  if (!Number.isFinite(tz) || tz < -12 || tz > 14) throw new InputError(`Múi giờ không hợp lệ: ${raw.tz}`);

  let place: Place | null = null;
  if (typeof raw.place === 'string' && raw.place.trim()) {
    place = findPlace(raw.place);
    if (!place) warnings.push(`Nơi sinh "${raw.place}" không có trong danh sách nên chưa tính được cung Mọc và 12 nhà. Hãy chọn tỉnh, thành trong danh sách.`);
  } else if (raw.place && typeof raw.place === 'object') {
    const { lat, lon } = raw.place;
    if (!(Math.abs(lat) <= 90 && Math.abs(lon) <= 180)) throw new InputError('Tọa độ nơi sinh không hợp lệ');
    place = raw.place;
  }
  if (dob.year < 1976 && raw.tz === undefined) {
    warnings.push('Trước 1976 múi giờ ở Việt Nam đổi nhiều lần; đang tính theo +07:00 nên giờ sinh có thể lệch so với giờ bây giờ.');
  }

  const asOf = raw.asOf ? parseDate(raw.asOf, 'Ngày xem')
    : { year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() };
  if (toUt(asOf, 0, 0, 0) < toUt(dob, 0, 0, 0)) throw new InputError('Ngày xem phải sau ngày sinh');

  let branch: number | null = null, dayOffset = 0;
  if (time) {
    branch = hourBranch(time.hour);
    dayOffset = time.hour === 23 ? 1 : 0;
    if (raw.trueSolarTime && !place) throw new InputError('Muốn dùng giờ mặt trời thật thì phải có tọa độ nơi sinh');
    if (place) {
      const solar = solarTime(dob, time.hour, time.minute, place.lon, tz);
      if (solar.branch !== branch) {
        const hm = `${String(solar.hour).padStart(2, '0')}:${String(solar.minute).padStart(2, '0')}`;
        warnings.push(`Giờ sinh sát ranh giới: theo đồng hồ là giờ ${BRANCHES[branch]}, theo giờ mặt trời thật (${hm}) là giờ ${BRANCHES[solar.branch]}. Đang dùng ${raw.trueSolarTime ? 'giờ mặt trời thật' : 'giờ đồng hồ'}.`);
      }
      if (raw.trueSolarTime) { branch = solar.branch; dayOffset = pillarDayOffset(solar); }
    }
  }
  if (!time) {
    const start = toUt(dob, 0, 0, tz);
    const { next } = surroundingTerms(start);
    if (next.ut < start + 86_400_000) {
      warnings.push(`Ngày sinh trùng tiết ${next.name} (${formatLocal(next.ut, tz)}): trụ tháng${next.branch === 2 ? ' và trụ năm' : ''} phụ thuộc giờ sinh.`);
    }
  }
  const tuviSchool = raw.tuviSchool ?? 'viet';
  if (tuviSchool !== 'viet' && tuviSchool !== 'nghe') throw new InputError(`Trường phái Tử Vi không hợp lệ: ${tuviSchool} (chọn viet hoặc nghe)`);
  const face = raw.face && Object.values(raw.face).some(Boolean) ? raw.face : null;
  return { name, gender: parseGender(raw.gender), ...dob, time, hourBranch: branch, pillarDay: fromJdn(jdn(dob) + dayOffset), place, tz, asOf, tuviSchool, face, warnings };
}
