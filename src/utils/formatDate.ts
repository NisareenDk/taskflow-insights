import dayjs from "dayjs";
import "dayjs/locale/th";

dayjs.locale("th");

// วันที่แบบสั้น เช่น 12 ธ.ค. 69
export const formatThaiDate = (date: string) => {
  if (!date) return "";

  const d = dayjs(date);
  if (!d.isValid()) return "";

  return `${d.date()} ${d.format("MMM")} ${(d.year() + 543) % 100}`;
};

// วันที่แบบเต็ม เช่น 12 ธันวาคม 2569
export const formatThaiDateFull = (date: string) => {
  if (!date) return "";

  const d = dayjs(date);
  if (!d.isValid()) return "";

  return `${d.date()} ${d.format("MMMM")} ${d.year() + 543}`;
};
