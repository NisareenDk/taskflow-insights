
import type { Task } from "../types/task";

export const initialTasks: Task[] = [
  {
    id: 1,
    title: "ออกแบบระบบดีไซน์",
    description: "กำหนดชุดสี รูปแบบตัวอักษร และองค์ประกอบพื้นฐานของระบบ",
    status: "todo",
    priority: "High",
    assignee: 1,
    dueDate: "2026-12-22",
  },
  {
    id: 2,
    title: "พัฒนาหน้าแดชบอร์ด",
    description: "ออกแบบและพัฒนาโครงสร้างหน้าหลักสำหรับแสดงภาพรวมของระบบ",
    status: "todo",
    priority: "Medium",
    assignee: 2,
    dueDate: "2026-12-24",
  },
  {
    id: 3,
    title: "พัฒนาระบบเข้าสู่ระบบ",
    description: "สร้างระบบเข้าสู่ระบบและสมัครสมาชิก พร้อมตรวจสอบสิทธิ์ผู้ใช้งาน",
    status: "progress",
    priority: "High",
    assignee: 3,
    dueDate: "2026-12-23",
  },
  {
    id: 4,
    title: "พัฒนาคอมโพเนนต์การ์ดงาน",
    description: "สร้างการ์ดแสดงข้อมูลงานที่สามารถนำกลับมาใช้ซ้ำได้",
    status: "review",
    priority: "Medium",
    assignee: 4,
    dueDate: "2026-12-25",
  },
  {
    id: 5,
    title: "เตรียมโครงสร้างโปรเจกต์",
    description: "ตั้งค่าโปรเจกต์ React และติดตั้ง Tailwind CSS",
    status: "done",
    priority: "Low",
    assignee: 1,
    dueDate: "2026-12-18",
  },
];
