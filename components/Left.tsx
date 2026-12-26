/** Số lượt còn lại trong ngày của máy này; không hiện khi trang không giới hạn. */
export function Left({ n }: { n: number | null }) {
  if (n === null) return null;
  return <small>{n ? `Hôm nay máy này còn xem được ${n} người mới.` : 'Hôm nay máy này đã hết lượt xem người mới, có lại sau 0 giờ đêm.'} Sửa tên hay thử giờ sinh khác không tốn thêm lượt.</small>;
}
