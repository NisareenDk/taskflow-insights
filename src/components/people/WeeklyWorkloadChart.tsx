import { useMemo, useState } from "react";
import type { Task } from "../../types/task";

import { Select } from "antd";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

import { getWeeklyWorkload } from "../../utils/workload";
import { formatThaiDate } from "../../utils/formatDate";
import { useTheme } from "../../contexts/ThemeContext";

interface WeeklyWorkloadChartProps {
  data: Task[];
  currentWeekStart: string;
}

export default function WeeklyWorkloadChart({
  data,
  currentWeekStart,
}: WeeklyWorkloadChartProps) {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const today = new Date();

  const [selectedMonth, setSelectedMonth] = useState(today.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(today.getFullYear());

  const weeklyData = useMemo(
    () => getWeeklyWorkload(data, selectedYear, selectedMonth),
    [data, selectedMonth, selectedYear],
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-semibold text-gray-800 dark:text-white mb-1">
            Workload
          </h3>

          <p className="text-xs text-gray-400">จำนวนงานที่ดำเนินการรายสัปดาห์</p>
        </div>
        <div className="flex gap-2 justify-end">
          <Select
            value={selectedMonth}
            onChange={(value) => setSelectedMonth(Number(value))}
            className="rounded-lg border p-2"
            options={Array.from({ length: 12 }, (_, index) => ({
              value: index + 1,
              label: new Date(2000, index).toLocaleString("th-TH", {
                month: "long",
              }),
            }))}
          />
          <Select
            value={selectedYear}
            onChange={(value) => setSelectedYear(Number(value))}
            className="rounded-lg border p-2"
            options={Array.from({ length: 5 }, (_, index) => {
              const year = today.getFullYear() - index;

              return {
                value: year,
                label: year + 543,
              };
            })}
          />
        </div>
      </div>

      <div className="w-full h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={weeklyData}
            margin={{ top: 20, right: 8, left: -20, bottom: 0 }}
          >
            {/* เส้น Grid แนวนอน */}
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#E5E7EB"
            />

            {/* แกน X แสดงชื่อสัปดาห์ */}
            <XAxis
              dataKey="label"
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: "#6B7280" }}
            />

            {/* แกน Y แสดงจำนวน Task */}
            <YAxis
              allowDecimals={false}
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: "#6B7280" }}
            />

            {/* Tooltip เมื่อ Hover ที่แท่งกราฟ */}
            <Tooltip
              cursor={{ 
                fill: isDark ? "#29293D" : "#efeefb",
              }}
              content={({ active, payload, label }) => {
                if (!active || !payload?.length) return null;

                const week = payload[0]?.payload;
                const value = payload[0]?.value;

                return (
                  <div className="min-w-[200px] rounded-xl border border-gray-100 bg-white p-3 shadow-lg dark:border-gray-700 dark:bg-[#29293D]">
                    <div className="mb-2 border-b border-gray-100 pb-2 dark:border-gray-700">
                      <p className="text-sm font-semibold text-gray-800 dark:text-white">
                        สัปดาห์ที่ {label}
                      </p>

                      {week && (
                        <p className="mt-1 text-xs text-gray-400">
                          {formatThaiDate(week.weekStart)} -{" "}
                          {formatThaiDate(week.weekEnd)}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-2">
                        <div className="h-2.5 w-2.5 rounded-full bg-[#635BDB]" />
                        <span className="text-xs text-gray-500 dark:text-gray-300">
                          ดำเนินการ
                        </span>
                      </div>

                      <span className="text-sm font-semibold text-[#635BDB]">
                        {value} งาน
                      </span>
                    </div>
                  </div>
                );
              }}
            />

            {/* แสดงแท่งกราฟ */}
            <Bar
              dataKey="count"
              name="Active Tasks"
              radius={[6, 6, 0, 0]}
              maxBarSize={48}
            >
              {weeklyData.map((week) => (
                <Cell
                  key={week.weekStart}
                  fill={
                    week.weekStart === currentWeekStart ? "#655dd8" : "#c1beef"
                  }
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
