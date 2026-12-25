import type { Task, WeeklyWorkload } from "../types/task";

/**
 * แปลงวันที่รูปแบบ YYYY-MM-DD ให้เป็น Date แบบ UTC
 * เพื่อให้การคำนวณวันที่ไม่คลาดเคลื่อนจาก Timezone ของเครื่อง
 */
function parseDate(date: string): Date {
  const [year, month, day] = date.split("-").map(Number);

  // JavaScript นับเดือนจาก 0-11 จึงต้องลบเดือนด้วย 1
  return new Date(Date.UTC(year, month - 1, day));
}

/**
 * แปลง Date กลับเป็น String รูปแบบ YYYY-MM-DD
 * ใช้สำหรับเก็บวันที่เริ่มต้นและสิ้นสุดของแต่ละสัปดาห์
 */
function formatDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/**
 * หาวันจันทร์ของสัปดาห์ที่วันที่กำหนดอยู่
 * เนื่องจากเรากำหนดให้ 1 สัปดาห์เริ่มวันจันทร์และจบวันอาทิตย์
 */
function getMonday(date: Date): Date {
  const result = new Date(date);
  const day = result.getUTCDay();

  // คำนวณจำนวนวันที่ต้องย้อนกลับไปยังวันจันทร์
  // ถ้าเป็นวันอาทิตย์ (0) ต้องย้อนกลับ 6 วัน
  const diff = day === 0 ? -6 : 1 - day;

  result.setUTCDate(result.getUTCDate() + diff);
  return result;
}

/**
 * เพิ่มจำนวนวันจากวันที่กำหนด
 * ใช้สำหรับหาวันอาทิตย์และวันเริ่มต้นของสัปดาห์ถัดไป
 */
function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setUTCDate(result.getUTCDate() + days);

  return result;
}

/**
 * แปลงวันที่ปัจจุบันให้เป็น UTC Date โดยอ้างอิงวันที่ตาม Timezone เครื่องผู้ใช้
 * ใช้เพื่อกำหนดว่าวันนี้คือวันไหน โดยไม่สนใจเวลาและนาที
 */
function getToday(asOf: Date): Date {
  return new Date(
    Date.UTC(asOf.getFullYear(), asOf.getMonth(), asOf.getDate()),
  );
}

/**
 * คำนวณจำนวน Task ที่มีช่วงเวลาทำงานทับซ้อนกับแต่ละสัปดาห์
 *
 * @param tasks รายการ Task ที่ต้องการนำมาคำนวณ
 * @param year ปีที่ต้องการดูข้อมูล เช่น 2026
 * @param month เดือนที่ต้องการดูข้อมูล เช่น 12 (ธันวาคม)
 * @param asOf วันที่ใช้อ้างอิงสำหรับการคำนวณ (ค่าเริ่มต้นคือวันนี้)
 *
 * @returns ข้อมูล Workload แยกตามสัปดาห์ พร้อมจำนวน Task และ Task IDs
 */

export function getWeeklyWorkload(
  tasks: Task[],
  year: number,
  month: number,
  asOf: Date = new Date(),
): WeeklyWorkload[] {
  // วันที่ปัจจุบัน ใช้สำหรับไม่ให้การนับเกินวันจริง
  const today = getToday(asOf);

  // หาวันแรกและวันสุดท้ายของเดือนที่เลือก
  // month - 1 เพราะ JavaScript เริ่มนับเดือนจาก 0
  const firstDay = new Date(Date.UTC(year, month - 1, 1));
  const lastDay = new Date(Date.UTC(year, month, 0));

  // ถ้าเลือกเดือนในอนาคต จะยังไม่มีสัปดาห์ให้แสดง
  if (firstDay > today) return [];

  // หาวันจันทร์ของสัปดาห์ที่มีวันที่ 1 ของเดือนอยู่
  // สัปดาห์แรกจึงอาจเริ่มต้นจากเดือนก่อนหน้าได้
  let weekStart = getMonday(firstDay);

  const result: WeeklyWorkload[] = [];
  let weekNumber = 1;

  // วนลูปทีละสัปดาห์ จนกว่าจะพ้นเดือนที่เลือก
  // และไม่แสดงสัปดาห์ที่ยังไม่เริ่มต้น
  while (weekStart <= lastDay && weekStart <= today) {
    // หาวันอาทิตย์ของสัปดาห์ โดยเพิ่มจากวันจันทร์อีก 6 วัน
    const weekEnd = addDays(weekStart, 6);

    // ถ้าเป็นสัปดาห์ปัจจุบัน ให้นับถึงวันนี้เท่านั้น
    // แต่ถ้าเป็นสัปดาห์ที่ผ่านมา ให้นับเต็มสัปดาห์
    const effectiveEnd = weekEnd > today ? today : weekEnd;

    // กรองเฉพาะ Task ที่มีช่วงเวลาทำงานทับซ้อนกับสัปดาห์นี้
    const activeTasks = tasks.filter((task) => {
      // Task ที่ยังไม่มีวันเริ่มทำงานจะไม่นำมานับ
      if (!task.startedAt) return false;

      const startedAt = parseDate(task.startedAt);

      // ถ้า Task เริ่มหลังช่วงเวลาที่ต้องการนับ
      // แสดงว่า Task นี้ยังไม่เริ่มในสัปดาห์ดังกล่าว
      if (startedAt > effectiveEnd) return false;

      // ถ้ามีวันเสร็จงาน ให้ใช้วันนั้นเป็นวันสิ้นสุด
      // ถ้ายังไม่เสร็จ จะถือว่ายังทำงานอยู่จนถึงวันนี้
      const completedAt = task.completedAt ? parseDate(task.completedAt) : null;

      // ถ้า Task เสร็จก่อนวันเริ่มต้นของสัปดาห์นี้
      // แสดงว่าไม่มีช่วงเวลาทำงานทับซ้อนกับสัปดาห์นี้
      if (completedAt && completedAt < weekStart) {
        return false;
      }

      // ถ้าไม่เข้าเงื่อนไขข้างต้น แสดงว่า Task นี้อยู่ในช่วงเวลาทำงานของสัปดาห์
      return true;
    });

    // บันทึกผลลัพธ์ของสัปดาห์นี้
    result.push({
      weekStart: formatDate(weekStart),
      weekEnd: formatDate(weekEnd),
      dateRange: `${formatDate(weekStart)} - ${formatDate(weekEnd)}`,
      // label: `Week ${weekNumber}`,
      label: String(weekNumber),
      count: activeTasks.length,
      taskIds: activeTasks.map((task) => task.id),
    });

    // เลื่อนไปยังวันจันทร์ของสัปดาห์ถัดไป
    weekStart = addDays(weekStart, 7);

    // เพิ่มลำดับสัปดาห์ เช่น Week 1, Week 2, Week 3
    weekNumber++;
  }

  return result;
}
