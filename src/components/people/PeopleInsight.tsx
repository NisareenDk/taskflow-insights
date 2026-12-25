import { useState, useMemo } from "react";
import { Grid, Input } from "antd";

const { useBreakpoint } = Grid;

import {
  Search,
  UserRound,
  ChevronDown,
  Users,
  ClipboardList,
  Clock,
  CheckCircle,
} from "lucide-react";

import Profile from "../people/Profile.tsx";

import type { Task } from "../../types/task";

import { useTheme } from "../../contexts/ThemeContext.tsx";
import { useLanguage } from "../../contexts/LanguageContext.tsx";

import { initialEmployees } from "../../data/mockEmployees";

interface TaskBoardProps {
  tasks: Task[];
  loading: boolean;
  onCreate: (data: Omit<Task, "id">) => Promise<void>;
  onUpdate: (id: number, data: Partial<Task>) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
}

export default function PeopleInsight({
  tasks,
}: TaskBoardProps) {
  const screens = useBreakpoint();
  const isMobile = !screens.md;

  const [search, setSearch] = useState("");

  const [expandedEmployees, setExpandedEmployees] = useState<
    Record<string, boolean>
  >({});

  const toggleEmployee = (id: number) => {
    setExpandedEmployees((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  console.log("initialEmployees", initialEmployees);

  // คำนวณ Cycle Time เป็นจำนวนวัน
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

    return (completedAt - startedAt) / (1000 * 60 * 60 * 24); // ผลลัพธ์ 'วัน'
  };

  // คำนวณค่าเฉลี่ย Cycle Time ของทั้งทีม
  const teamAverageCycleTime = useMemo(() => {
    const cycleTimes = tasks
      .filter((task) => task.status === "done")
      .map(getCycleTime)
      .filter((value): value is number => value !== null);

    console.log("cycleTimes", cycleTimes);

    if (cycleTimes.length === 0) {
      return null;
    }

    return (
      cycleTimes.reduce((total, value) => total + value, 0) / cycleTimes.length
    );
  }, [tasks]);

  console.log("team avg", teamAverageCycleTime);

  // คำนวณสถิติรวมของทีม
  const teamStats = useMemo(() => {
    return {
      employees: initialEmployees.length,
      total: tasks.length,
      progress: tasks.filter((task) => task.status === "progress").length,
      done: tasks.filter((task) => task.status === "done").length,
    };
  }, [tasks]);

  // ค้นหาพนักงาน
  const filteredEmployees = useMemo(() => {
    return initialEmployees.filter((employee) => {
      const fullName = `${employee.name} ${employee.last_name}`;
      const searchText = search.toLowerCase();

      return (
        fullName.toLowerCase().includes(searchText) ||
        employee.job_title.toLowerCase().includes(searchText)
      );
    });
  }, [search]);

  // สถิติ Task รายบุคคล
  const getEmployeeStats = (employeeId: number) => {
    const employeeTasks = tasks.filter((task) => task.assignee === employeeId);

    return {
      total: employeeTasks.length,
      todo: employeeTasks.filter((task) => task.status === "todo").length,
      progress: employeeTasks.filter((task) => task.status === "progress")
        .length,
      review: employeeTasks.filter((task) => task.status === "review").length,
      done: employeeTasks.filter((task) => task.status === "done").length,
    };
  };

  // Avatar ตัวอักษรย่อ
  const getInitials = (employee: Employee) => {
    return `${employee.name.charAt(0)}${employee.last_name.charAt(0)}`;
  };

  // type Employee = (typeof initialEmployees)[number];

  return (
    <div className="min-h-screen space-y-5">
      <div>
        <h2 className="text-xl font-bold text-gray-800 dark:text-white">
          People Insights
        </h2>
        <p className="text-sm text-gray-400 mt-1">
          ภาพรวมการทำงานและข้อมูลพนักงาน
        </p>
      </div>

      {/* Team Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-white dark:bg-[#29293D] rounded-2xl p-4 border border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div className="p-2 rounded-xl bg-[#635BDB]/10">
              <Users size={20} className="text-[#635BDB]" />
            </div>
          </div>

          <p className="text-2xl font-bold text-gray-800 dark:text-white mt-3">
            {teamStats.employees}
          </p>
          <p className="text-xs text-gray-400 mt-1">พนักงานทั้งหมด</p>
        </div>

        <div className="bg-white dark:bg-[#29293D] rounded-2xl p-4 border border-gray-100 dark:border-gray-700">
          <div className="p-2 rounded-xl bg-gray-100 dark:bg-gray-700 w-fit">
            <ClipboardList
              size={20}
              className="text-gray-600 dark:text-gray-300"
            />
          </div>

          <p className="text-2xl font-bold text-gray-800 dark:text-white mt-3">
            {teamStats.total}
          </p>
          <p className="text-xs text-gray-400 mt-1">งานทั้งหมด</p>
        </div>

        <div className="bg-white dark:bg-[#29293D] rounded-2xl p-4 border border-gray-100 dark:border-gray-700">
          <div className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950 w-fit">
            <Clock size={20} className="text-blue-500" />
          </div>

          <p className="text-2xl font-bold text-blue-500 mt-3">
            {teamStats.progress}
          </p>
          <p className="text-xs text-gray-400 mt-1">กำลังดำเนินการ</p>
        </div>

        <div className="bg-white dark:bg-[#29293D] rounded-2xl p-4 border border-gray-100 dark:border-gray-700">
          <div className="p-2 rounded-xl bg-green-50 dark:bg-green-950 w-fit">
            <CheckCircle size={20} className="text-green-500" />
          </div>

          <p className="text-2xl font-bold text-green-500 mt-3">
            {teamStats.done}
          </p>
          <p className="text-xs text-gray-400 mt-1">สำเร็จ</p>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row items-start gap-4">
        <div className="w-full">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="min-w-0">
              <h3 className="font-semibold text-gray-800 dark:text-white">
                Team Members
              </h3>
              <p className="text-xs text-gray-400 mt-1">
                รายชื่อและประสิทธิภาพการทำงานของพนักงาน
              </p>
            </div>

            <div className="flex items-center gap-3">
              <Input
                placeholder="ค้นหาพนักงาน..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                allowClear
                prefix={<Search size={16} className="text-gray-400" />}
                className="h-10 rounded-xl"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-1 xl:grid-cols-1 gap-3">
            {filteredEmployees.map((employee) => {
              const stats = getEmployeeStats(employee.id);

              const isExpanded = !!expandedEmployees[employee.id];

              const completion =
                stats.total > 0
                  ? Math.round((stats.done / stats.total) * 100)
                  : 0;

              return (
                <div
                  key={employee.id}
                  className={`
                    bg-white dark:bg-[#29293D]
                    rounded-2xl p-4
                    border transition-all
                    ${
                      isExpanded
                        ? "border-[#c1beef] ring-1 ring-[#c1beef] dark:border-[#6e6c89] dark:ring-[#6e6c89]"
                        : "border-gray-100 dark:border-gray-700"
                    }
                  `}
                >
                  <button
                    type="button"
                    onClick={() => toggleEmployee(employee.id)}
                    className="w-full flex items-center gap-3 text-left"
                  >
                    {!isExpanded && (
                      <>
                        {employee.profile_image ? (
                          <img
                            src={employee.profile_image}
                            alt={employee.name}
                            className="w-11 h-11 rounded-full object-cover shrink-0"
                          />
                        ) : (
                          <div className="w-11 h-11 rounded-full bg-[#635BDB]/10 text-[#635BDB] flex items-center justify-center font-semibold shrink-0">
                            {getInitials(employee)}
                          </div>
                        )}

                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-sm text-gray-800 dark:text-white truncate">
                            {employee.name} {employee.last_name}
                          </h4>
                          <p className="text-xs text-gray-400 mt-1 truncate">
                            {employee.job_title}
                          </p>
                        </div>
                      </>
                    )}

                    <ChevronDown
                      size={18}
                      className={`text-gray-400 transition-transform ml-auto ${
                        isExpanded ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {!isExpanded && (
                    <>
                      <div className="border-t border-gray-100 dark:border-gray-700 my-4" />
                      <div className="grid grid-cols-3 gap-3">
                        {[
                          {
                            label: "งานทั้งหมด",
                            value: stats.total,
                            color: "text-[#635BDB]",
                            bg: "bg-[#635BDB]/10",
                          },
                          {
                            label: "กำลังดำเนินการ",
                            value: stats.progress,
                            color: "text-blue-500",
                            bg: "bg-blue-500/10",
                          },
                          {
                            label: "สำเร็จ",
                            value: stats.done,
                            color: "text-[#58BB7A]",
                            bg: "bg-[#58BB7A]/10",
                          },
                        ].map((item) => (
                          <div
                            key={item.label}
                            className={`${item.bg} rounded-xl p-3`}
                          >
                            <p className={`text-xl font-bold ${item.color}`}>
                              {item.value}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              {item.label}
                            </p>
                          </div>
                        ))}
                      </div>

                      <div className="mt-4">
                        <div className="flex justify-between mb-2">
                          <span className="text-xs text-gray-400">
                            Completion Rate
                          </span>
                          <span className="text-xs font-semibold text-[#00BC7D]">
                            {completion}%
                          </span>
                        </div>

                        <div className="w-full h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#00BC7D] rounded-full"
                            style={{ width: `${completion}%` }}
                          />
                        </div>
                      </div>
                    </>
                  )}

                  {isExpanded && (
                    <div className="mt-0 dark:border-gray-700">
                      <Profile
                        employee={employee}
                        tasks={tasks}
                        teamAverageCycleTime={teamAverageCycleTime}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Empty State */}
          {filteredEmployees.length === 0 && (
            <div className="py-16 text-center">
              <UserRound size={32} className="mx-auto mb-3 text-gray-300" />
              <p className="text-sm text-gray-400">ไม่พบข้อมูลพนักงาน</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
