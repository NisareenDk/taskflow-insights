import { useMemo } from "react";
import { Tooltip } from "antd";
import { ActivityCalendar } from "react-activity-calendar";
import type { Task } from "../../types/task";
import { formatThaiDate } from "../../utils/formatDate";

export default function WorkActivityHeatmap({ data = [] }: { data: Task[] }) {
  const calendarData = useMemo(() => {
    const countMap: Record<string, number> = {};

    // นับจำนวนงานที่ปิดสำเร็จในแต่ละวัน
    data.forEach((task) => {
      if (task.status === "done" && task.completedAt) {
        const date = task.completedAt;
        countMap[date] = (countMap[date] || 0) + 1;
      }
    });

    // สร้างข้อมูลย้อนหลัง 120 วัน
    const result = [];
    const today = new Date();

    for (let i = 120; i >= 0; i--) {
      const d = new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate() - i,
      );

      const dateStr = [
        d.getFullYear(),
        String(d.getMonth() + 1).padStart(2, "0"),
        String(d.getDate()).padStart(2, "0"),
      ].join("-");

      const count = countMap[dateStr] || 0;

      // กำหนดระดับความเข้มของสีตามจำนวนงาน
      const level =
        count === 0
          ? 0
          : count === 1
            ? 1
            : count === 2
              ? 2
              : count <= 4
                ? 3
                : 4;

      result.push({
        date: dateStr,
        count,
        level,
      });
    }

    return result;
  }, [data]);

  return (
    <div className="space-y-3">
      <div>
        <h3 className="font-semibold text-gray-800 dark:text-white mb-1 mt-4">
          Workload
        </h3>

        <p className="text-xs text-gray-400">จำนวนงานที่ดำเนินการรายสัปดาห์</p>
      </div>

      <div className="w-full min-w-0 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#252537] p-4 overflow-x-auto">
        <ActivityCalendar
          data={calendarData}
          blockSize={22}
          blockMargin={4}
          fontSize={13}
          theme={{
            light: ["#f3f4f6", "#dcdaf8", "#b9b4f0", "#8b83e5", "#655dd7"],
            dark: ["#29283f", "#49438f", "#655dd7", "#8b83e5", "#b9b4f0"],
          }}
          labels={{
            totalCount: "ปิดงาน {{count}} งาน",
            legend: {
              less: "น้อย",
              more: "มาก",
            },
          }}
          renderBlock={(block, activity) => (
            <Tooltip
              title={
                <div className="py-1 px-1 min-w-[130px]">
                  <p className="text-xs text-gray-300 mb-1">
                    {formatThaiDate(activity.date)}
                  </p>
                  <p className="text-sm font-semibold text-white">
                    สำเร็จ {activity.count} งาน
                  </p>
                </div>
              }
              color="#252537"
              placement="top"
              mouseEnterDelay={0.1}
            >
              <g>{block}</g>
            </Tooltip>
          )}
        />
      </div>
    </div>
  );
}
