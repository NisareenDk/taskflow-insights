import { useMemo } from "react";
import {
  CheckCircle2,
  Clock3,
  AlertCircle,
  TrendingDown,
  TrendingUp,
  CalendarDays
} from "lucide-react";

import { useLanguage } from "../../contexts/LanguageContext";
import { initialEmployees } from "../../data/mockEmployees";

import WeeklyWorkloadChart from "./WeeklyWorkloadChart";
import WorkActivityHeatmap from "./WorkActivityHeatmap";
import { formatThaiDateFull } from "../../utils/formatDate";

import type { Task } from "../../types/task";

type Employee = (typeof initialEmployees)[number];

interface ProfileProps {
  employee: Employee;
  tasks: Task[];
  teamAverageCycleTime: number | null;
  selectedPeriod?: "4weeks" | "all";
}

export default function Profile({
  employee,
  tasks,
  teamAverageCycleTime,
}: ProfileProps) {
  console.log("pf team", teamAverageCycleTime);
  console.log("employee", employee);
  console.log("all tasks", tasks);
  const { t } = useLanguage();

  const fullName = `${employee.name ?? ""} ${employee.last_name ?? ""}`.trim();

  // Match employee with task assignee
  const employeeId = String((employee as any).id ?? "");

  const memberTasks = useMemo(() => {
    return tasks.filter((task) => {
      return String(task.assignee ?? "") === employeeId;
    });
  }, [tasks, employeeId]);

  const recentTasks = useMemo(() => {
    return [...memberTasks]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime()
      )
      .slice(0, 5);
  }, [memberTasks]);

  const recentTask = recentTasks[0];

  console.log("member tasks", memberTasks);
  console.log("recentTasks", recentTasks);
  console.log("recentTask 8888", recentTask);

  const isCompleted = (task: Task) => task.status?.toLowerCase() === "done";

  const isInProgress = (task: Task) => task.status === "progress";

  const isOverdue = (task: Task) => {

    if (!task.dueDate) {
      return false;
    }

    const todayTH = new Date(
      new Date().toLocaleString("en-US", {
        timeZone: "Asia/Bangkok",
      }),
    );

    const dueDate = new Date(`${task.dueDate}T00:00:00+07:00`);

    return !isNaN(dueDate.getTime()) && dueDate.getTime() < todayTH.getTime();
  };

  const completedTasks = memberTasks.filter(isCompleted);
  const inProgressTasks = memberTasks.filter(isInProgress);
  const overdueTasks = memberTasks.filter(isOverdue);

  console.log("overdueTasks", overdueTasks);

  // คำนวณ Cycle Time ของแต่ละ Task (หน่วย: วัน)
  const getCycleTime = (task: Task): number | null => {
    if (!task.startedAt || !task.completedAt) {
      return null;
    }

    const startedAt = new Date(task.startedAt).getTime();
    const completedAt = new Date(task.completedAt).getTime();

    if (
      Number.isNaN(startedAt) ||
      Number.isNaN(completedAt) ||
      completedAt < startedAt
    ) {
      return null;
    }

    return (completedAt - startedAt) / (1000 * 60 * 60 * 24);
  };

  // คำนวณค่าเฉลี่ย Cycle Time ของสมาชิก
  const memberAverageCycleTime = useMemo(() => {
    const cycleTimes = memberTasks
      .filter(isCompleted)
      .map(getCycleTime)
      .filter((value): value is number => value !== null);

    if (cycleTimes.length === 0) {
      return null;
    }

    return (
      cycleTimes.reduce((total, value) => total + value, 0) / cycleTimes.length
    );
  }, [memberTasks]);

  // เปรียบเทียบกับค่าเฉลี่ยทีม
  const cycleTimeDifference =
    memberAverageCycleTime !== null && teamAverageCycleTime !== null
      ? memberAverageCycleTime - teamAverageCycleTime
      : null;

  const isFaster = cycleTimeDifference !== null && cycleTimeDifference < 0;

  const isSlower = cycleTimeDifference !== null && cycleTimeDifference > 0;

  const stats = [
    {
      label: "สำเร็จ",
      value: completedTasks.length,
      icon: CheckCircle2,
      color: "text-emerald-500",
      bg: "bg-emerald-50 dark:bg-emerald-500/10",
    },
    {
      label: "ดำเนินการ",
      value: inProgressTasks.length,
      icon: Clock3,
      color: "text-blue-500",
      bg: "bg-blue-50 dark:bg-blue-500/10",
    },
    {
      label: "เลยกำหนด",
      value: overdueTasks.length,
      icon: AlertCircle,
      color: "text-red-500",
      bg: "bg-red-50 dark:bg-red-500/10",
    },
  ];

  return (
    <aside className="w-full space-y-6">
      <div className="flex flex-col items-center text-center">
        <div className="w-20 h-20 rounded-full overflow-hidden flex items-center justify-center bg-[#EAE8FF] text-[#635BDB] text-2xl font-semibold">
          {employee.profile_image ? (
            <img
              src={employee.profile_image}
              alt={fullName}
              className="w-full h-full object-cover"
            />
          ) : (
            <>
              {employee.name?.charAt(0)}
              {employee.last_name?.charAt(0)}
            </>
          )}
        </div>

        <h2 className="mt-4 text-xl font-bold text-gray-800 dark:text-white">
          {fullName}
        </h2>

        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          {employee.job_title || "-"}
        </p>
      </div>

      <div className="border-t border-gray-200 dark:border-gray-700 pt-5">
        <h3 className="font-semibold text-gray-800 dark:text-white mb-4">
          Task Overview
        </h3>

        <div className="grid grid-cols-3 gap-2">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div key={stat.label} className={`${stat.bg} rounded-xl p-3`}>
                <Icon size={19} className={stat.color} />

                <p className="text-2xl font-bold text-gray-800 dark:text-white mt-2">
                  {stat.value}
                </p>

                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {stat.label}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Cycle Time */}
      {/* Average Cycle Time */}
      <div className="border-t border-gray-200 dark:border-gray-700 pt-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-800 dark:text-white">
            Cycle Time
          </h3>
        </div>

        <div className="rounded-xl border border-gray-200 dark:border-gray-700 p-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
                ค่าเฉลี่ยบุคคล
              </p>

              <p className="text-2xl font-bold text-gray-800 dark:text-white">
                {memberAverageCycleTime !== null
                  ? `${memberAverageCycleTime.toFixed(1)}`
                  : "-"}
                {memberAverageCycleTime !== null && (
                  <span className="text-sm font-normal ml-1">วัน</span>
                )}
              </p>
            </div>

            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
                ค่าเฉลี่ยทีม
              </p>

              <p className="text-2xl font-bold text-gray-800 dark:text-white">
                {teamAverageCycleTime !== null
                  ? `${teamAverageCycleTime.toFixed(1)}`
                  : "-"}
                {teamAverageCycleTime !== null && (
                  <span className="text-sm font-normal ml-1">วัน</span>
                )}
              </p>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700">
            {cycleTimeDifference !== null ? (
              <div
                className={`flex items-center gap-2 text-sm font-medium ${
                  isFaster
                    ? "text-emerald-600 dark:text-emerald-400"
                    : isSlower
                      ? "text-red-500 dark:text-red-400"
                      : "text-gray-500 dark:text-gray-400"
                }`}
              >
                {isFaster ? (
                  <TrendingDown size={18} />
                ) : isSlower ? (
                  <TrendingUp size={18} />
                ) : (
                  <Clock3 size={18} />
                )}

                <span>
                  {cycleTimeDifference === 0
                    ? "เท่ากับค่าเฉลี่ยทีม"
                    : `${Math.abs(cycleTimeDifference).toFixed(1)} วัน ${
                        isFaster
                          ? "เร็วกว่าค่าเฉลี่ยทีม"
                          : "ช้ากว่าค่าเฉลี่ยทีม"
                      }`}
                </span>
              </div>
            ) : (
              <p className="text-sm text-gray-400">
                ยังไม่มีข้อมูลเพียงพอสำหรับเปรียบเทียบ
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="space-y-3 border-t border-gray-200 dark:border-gray-700 pt-5">
        <h3 className="font-semibold text-gray-800 dark:text-white">
          งานล่าสุด
        </h3>

        {recentTask && (
          <div className="rounded-xl border border-gray-200 dark:border-gray-700
            bg-white dark:bg-[#252537] p-4 space-y-3"
          >
            <div className="space-y-1">
              <h4 className="font-semibold text-gray-800 dark:text-white">
                {recentTask.title}
              </h4>

              <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
                {recentTask.description || "ไม่มีรายละเอียด"}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <span className="px-2.5 py-1 rounded-lg text-xs font-medium
                bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400"
              >
                {recentTask.status}
              </span>

              <span className="px-2.5 py-1 rounded-lg text-xs font-medium
                bg-orange-50 text-orange-600 dark:bg-orange-500/10 dark:text-orange-400"
              >
                {recentTask.priority} Priority
              </span>
            </div>

            <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
              <CalendarDays size={14} />
              <span>กำหนดส่ง : {formatThaiDateFull(recentTask.dueDate)}</span>
            </div>
          </div>
        )}
      </div>

      {/* Weekly Workload Chart */}
      <div className="border-t border-gray-200 dark:border-gray-700 pt-5">
        <WeeklyWorkloadChart
          data={memberTasks}
          currentWeekStart="2026-12-21"
        />

        {/* Work Activity Heatmap */}
        <div className="border-t border-gray-200 dark:border-gray-700 pt-5">
          <WorkActivityHeatmap data={memberTasks} />
        </div>
      </div>
    </aside>
  );
}
