import { useState, useMemo } from "react";
import {
  Modal,
  Form,
  Input,
  Select,
  DatePicker,
  Popconfirm,
  message,
  Grid,
} from "antd";

const { useBreakpoint } = Grid;

import {
  Plus,
  Search,
  Pencil,
  Trash2,
  CalendarDays,
  UserRound,
  X,
  ChevronDown,
  ChevronLeft,
  ClipboardList,
} from "lucide-react";

import Profile from "../people/Profile.tsx";
import TaskCardSkeleton from "./TaskCardSkeleton";

import dayjs from "dayjs";
import type { Task, TaskStatus, Priority } from "../../types/task";

import { useTheme } from "../../contexts/ThemeContext.tsx";
import { useLanguage } from "../../contexts/LanguageContext.tsx";

import { initialEmployees } from "../../data/mockEmployees";

import {
  DndContext,
  DragOverlay,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  closestCorners,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";

import { DraggableTask } from "../../components/dnd/DraggableTask";
import { DroppableColumn } from "../../components/dnd/DroppableColumn";

import { createPortal } from "react-dom";

const { TextArea } = Input;

interface TaskBoardProps {
  tasks: Task[];
  loading: boolean;
  onCreate: (data: Omit<Task, "id">) => Promise<void>;
  onUpdate: (id: number, data: Partial<Task>) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
}

const priorityStyles: Record<Priority, string> = {
  High: "bg-red-50 text-red-600 dark:bg-red-950 dark:text-red-300",
  Medium: "bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-300",
  Low: "bg-green-50 text-green-600 dark:bg-green-950 dark:text-green-300",
};

export default function TaskBoard({
  tasks,
  loading,
  onCreate,
  onUpdate,
  onDelete,
}: TaskBoardProps) {
  const { t } = useLanguage();

  const screens = useBreakpoint();
  const isMobile = !screens.md;

  const [isFormValid, setIsFormValid] = useState(false);
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm();

  const [openColumns, setOpenColumns] = useState<Record<string, boolean>>({
    // todo: true,
  });

  const toggleColumn = (id: string) => {
    setOpenColumns((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const columns = [
    { id: "todo", title: t("To Do"), color: "bg-slate-400" },
    { id: "progress", title: t("Progress"), color: "bg-blue-500" },
    { id: "review", title: t("Review"), color: "bg-amber-500" },
    { id: "done", title: t("Done"), color: "bg-green-500" },
  ] as const;

  const getAssignee = (assigneeId: number) => {
    return initialEmployees.find((employee) => employee.id === assigneeId);
  };

  const employeeOptions = initialEmployees.map((employee) => ({
    label: `${employee.name} ${employee.last_name}`,
    value: employee.id,
  }));

  // Search และ filter (ผู้รับผิดชอบ, priority)
  const filteredTasks = tasks.filter((task) => {
    const employee = getAssignee(task.assignee);

    const searchText = [
      task.title,
      task.description,
      employee?.name,
      employee?.last_name,
      task.priority,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return searchText.includes(search.toLowerCase());
  });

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

  const openCreate = () => {
    setEditingTask(null);
    form.resetFields();

    // form.setFieldsValue({
    //   status: "todo",
    //   priority: "Medium",
    // });

    setIsModalOpen(true);
  };

  const openEdit = (task: Task) => {
    setEditingTask(task);

    form.setFieldsValue({
      ...task,
      dueDate: task.dueDate ? dayjs(task.dueDate) : null,
    });

    setIsModalOpen(true);
  };

  const closeModal = () => {
    form.resetFields();
    setIsFormValid(false);
    setIsModalOpen(false);
    setEditingTask(null);
  };

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      setSaving(true);

      const assignee = values.assignee;

      const taskData = {
        title: values.title.trim(),
        description: values.description || "",
        status: values.status as TaskStatus,
        priority: values.priority as Priority,
        assignee,
        dueDate: values.dueDate.format("YYYY-MM-DD"),
      };

      if (editingTask) {
        await onUpdate(editingTask.id, taskData);
        message.success("แก้ไขงานสำเร็จ !");
      } else {
        await onCreate(taskData);
        message.success("เพิ่มงานสำเร็จ !");
      }

      closeModal();
    } catch (error) {
      if (error instanceof Error) {
        message.error(error.message);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await onDelete(id);
      message.success("ลบรายการสำเร็จ !");
    } catch {
      message.error("เกิดข้อผิดพลาดในการลบรายการ !");
    }
  };

  const statusOptions = [
    { label: t("To Do"), value: "todo" },
    { label: t("Progress"), value: "progress" },
    { label: t("Review"), value: "review" },
    { label: t("Done"), value: "done" },
  ];

  const priorityOptions = [
    { label: t("High"), value: "High" },
    { label: t("Medium"), value: "Medium" },
    { label: t("Low"), value: "Low" },
  ];

  type Employee = (typeof initialEmployees)[number];

  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(
    null,
  );

  const openProfile = (employee: Employee) => {
    setSelectedEmployee(employee);
  };

  const closeProfile = () => {
    setSelectedEmployee(null);
  };

  const sensors = useSensors(
    // เมาส์ขยับอย่างน้อย 8px ก่อนเริ่มลาก
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),

    // กดค้าง 200ms
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 200,
        tolerance: 8,
      },
    }),
  );

  const handleDragStart = (event: DragStartEvent) => {
    const task = event.active.data.current?.task as Task;

    if (task) {
      setActiveTask(task);
    }
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;

    setActiveTask(null);

    if (!over) return;

    const task = active.data.current?.task as Task | undefined;
    const newStatus = over.data.current?.status as TaskStatus | undefined;

    if (!task || !newStatus) return;

    if (task.status === newStatus) return;

    try {
      const now = dayjs().toISOString();

      const updateData: Partial<Task> = {
        status: newStatus,
      };

      // เมื่อเริ่มทำงานครั้งแรก
      if (newStatus === "progress" && !task.startedAt) {
        updateData.startedAt = now;
      }

      // เมื่อย้ายไป Review แต่ยังไม่มีวันเริ่มทำงาน
      if (newStatus === "review" && !task.startedAt) {
        updateData.startedAt = now;
      }

      // เมื่อทำงานเสร็จ
      if (newStatus === "done") {
        if (!task.startedAt) {
          updateData.startedAt = now;
        }

        updateData.completedAt = now;
      }

      // เมื่อย้ายงานออกจาก Done
      if (task.status === "done" && newStatus !== "done") {
        updateData.completedAt = null;
      }

      await onUpdate(task.id, updateData);

      message.success("ย้ายงานสำเร็จ !");
    } catch {
      message.error("เกิดข้อผิดพลาดในการย้ายงาน !");
    }
  };

  const handleDragCancel = () => {
    setActiveTask(null);
  };

  return (
    <div className="min-h-screen">
      <div
        className={`
            ${isMobile ? "hidden" : "flex"}
            flex-1 min-w-0 
          `}
      >
        <div className="flex-1 min-w-0 w-full lg:pr-4">
          <header className="flex items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-[#25243A] dark:text-white">
                {t("taskBoard")}
              </h1>

              <p className="text-sm text-gray-500">{t("กระดานจัดการงาน")}</p>
            </div>

            <button
              onClick={openCreate}
              className="flex items-center justify-center gap-2
                bg-[#635BDB] hover:bg-[#5149C6] text-white
                px-5 py-3 max-sm:px-3 rounded-xl text-sm font-medium 
              "
            >
              <Plus size={18} />
              <span className="hidden sm:inline">{t("addTask")}</span>
            </button>
          </header>

          {/* Search */}
          <div className="flex gap-3 my-4">
            <div
              className="flex items-center gap-2
                bg-white dark:bg-[#1C1C2E]
                border border-gray-200 dark:border-gray-700
                rounded-xl px-4 py-3 flex-1 max-w-md
              "
            >
              <Search size={18} className="text-gray-400" />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t("search")}
                className="outline-none text-sm w-full bg-transparent text-gray-800 dark:text-white"
              />
            </div>
          </div>

          {/* Kanban Board */}
          <DndContext
            sensors={sensors}
            collisionDetection={closestCorners} // ตรวจสอบว่า Task ที่ลากอยู่ใกล้กับพื้นที่ Drop ไหนมากที่สุด
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onDragCancel={handleDragCancel}
          >
            <div
              className={`grid grid-cols-1 md:grid-cols-1 ${
                selectedEmployee ? "lg:grid-cols-4" : "lg:grid-cols-4"
              } gap-3 lg:gap-2 items-start`}
            >
              {columns.map((column) => {
                const columnTasks = filteredTasks.filter(
                  (task) => task.status === column.id,
                );

                const isOpen = !!openColumns[column.id];

                return (
                  <section
                    key={column.id}
                    className="bg-[#F0F0F6] dark:bg-[#252537]
                      rounded-2xl p-2
                      flex flex-col
                      min-h-0
                      h-auto
                    "
                  >
                    <div
                      onClick={() => toggleColumn(column.id)}
                      className="flex items-center justify-between px-2 py-1.5 cursor-pointer lg:cursor-default select-none"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className={`w-2.5 h-2.5 rounded-full ${column.color}`}
                        />

                        <h3 className="font-semibold text-sm text-gray-700 dark:text-gray-200">
                          {column.title}
                        </h3>

                        <span className="text-xs text-gray-400 bg-white dark:bg-gray-800 rounded-full px-2 py-0.5">
                          {columnTasks.length}
                        </span>
                      </div>

                      <ChevronDown
                        size={18}
                        className={`text-gray-400 transition-transform lg:hidden ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />

                      {/* <MoreHorizontal size={20} className="text-gray-400" /> */}
                    </div>

                    <div
                      className={`  
                        ${isOpen ? "flex" : "hidden"}
                        lg:flex
                        flex-col
                        w-full
                        mt-3
                        overflow-visible
                        pr-1
                      `}
                    >
                      <DroppableColumn id={column.id}>
                        <div className="space-y-3 w-full">
                          {loading ? (
                            Array.from({ length: 3 }).map((_, index) => (
                              <TaskCardSkeleton
                                key={`skeleton-${column.id}-${index}`}
                                isMobile={isMobile}
                              />
                            ))
                          ) : (
                            <>
                              {columnTasks.map((task) => {
                                const employee = getAssignee(task.assignee);

                                return (
                                  <>
                                    {isMobile ? (
                                      <DraggableTask key={task.id} task={task}>
                                        <article
                                          className="
                                            bg-white dark:bg-[#29293D]
                                            rounded-xl p-4 shadow-sm
                                            border border-gray-100 dark:border-[#3A3A50]
                                            hover:shadow-md
                                            transition-all duration-200
                                          "
                                        >
                                          <div className="flex justify-between items-start gap-2 mb-1">
                                            <h4 className="font-semibold text-sm text-gray-800 dark:text-white">
                                              {task.title}
                                            </h4>

                                            <div className="flex items-center gap-2">
                                              <button
                                                onClick={() => openEdit(task)}
                                                aria-label="Edit task"
                                              >
                                                <Pencil
                                                  size={15}
                                                  className="text-gray-400 hover:text-[#635BDB]"
                                                />
                                              </button>

                                              <Popconfirm
                                                title="ลบงานนี้ ?"
                                                description="ลบแล้วไม่สามารถกู้คืนได้"
                                                okText="ลบ"
                                                cancelText="ยกเลิก"
                                                okButtonProps={{ danger: true }}
                                                onConfirm={() =>
                                                  handleDelete(task.id)
                                                }
                                              >
                                                <button aria-label="Delete task">
                                                  <Trash2
                                                    size={15}
                                                    className="text-gray-400 hover:text-red-500"
                                                  />
                                                </button>
                                              </Popconfirm>
                                            </div>
                                          </div>

                                          <div className="flex justify-between">
                                            <p className="text-xs text-gray-400 mt-1 mr-6 leading-relaxed">
                                              {task.description}
                                            </p>

                                            <div className="flex items-end gap-2 mt-auto shrink-0">
                                              <div
                                                className={`text-xs font-medium px-2 py-1 rounded-md ${priorityStyles[task.priority]}`}
                                              >
                                                {task.priority}
                                              </div>

                                              <div
                                                onClick={() =>
                                                  employee &&
                                                  openProfile(employee)
                                                }
                                                className="flex items-center gap-2 min-w-0 cursor-pointer hover:opacity-70 transition"
                                              >
                                                <div
                                                  className="w-7 h-7 shrink-0
                                                rounded-full bg-[#EAE8FF]
                                                text-[#635BDB] flex items-center
                                                justify-center text-xs font-semibold overflow-hidden
                                              "
                                                >
                                                  {employee?.profile_image ? (
                                                    <img
                                                      src={
                                                        employee.profile_image
                                                      }
                                                      alt={`${employee.name} ${employee.last_name}`}
                                                      className="w-full h-full rounded-full object-cover"
                                                      onError={(e) => {
                                                        e.currentTarget.style.display =
                                                          "none";
                                                      }}
                                                    />
                                                  ) : (
                                                    `${employee?.name?.charAt(0) ?? ""}${employee?.last_name?.charAt(0) ?? ""}` || (
                                                      <UserRound size={16} />
                                                    )
                                                  )}
                                                </div>
                                              </div>
                                            </div>
                                          </div>
                                        </article>
                                      </DraggableTask>
                                    ) : (
                                      <DraggableTask key={task.id} task={task}>
                                        <article
                                          className="bg-white dark:bg-[#29293D]
                                            rounded-xl p-4 shadow-sm
                                            border border-gray-100 dark:border-gray-700
                                            hover:shadow-md transition
                                          "
                                        >
                                          <div className="flex justify-between items-start gap-2">
                                            <span
                                              className={`text-xs font-medium px-2 py-1 rounded-md ${priorityStyles[task.priority]}`}
                                            >
                                              {task.priority}
                                            </span>

                                            <div className="flex items-center gap-2">
                                              <button
                                                onClick={() => openEdit(task)}
                                                aria-label="Edit task"
                                              >
                                                <Pencil
                                                  size={15}
                                                  className="text-gray-400 hover:text-[#635BDB]"
                                                />
                                              </button>

                                              <Popconfirm
                                                title="ลบงานนี้ ?"
                                                description="ลบแล้วไม่สามารถกู้คืนได้"
                                                okText="ลบ"
                                                cancelText="ยกเลิก"
                                                okButtonProps={{ danger: true }}
                                                onConfirm={() =>
                                                  handleDelete(task.id)
                                                }
                                              >
                                                <button aria-label="Delete task">
                                                  <Trash2
                                                    size={15}
                                                    className="text-gray-400 hover:text-red-500"
                                                  />
                                                </button>
                                              </Popconfirm>
                                            </div>
                                          </div>

                                          <h4 className="font-semibold text-sm text-gray-800 dark:text-white mt-3">
                                            {task.title}
                                          </h4>

                                          <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                                            {task.description}
                                          </p>

                                          <div
                                            className="border-t border-gray-100
                                          dark:border-gray-700 mt-4 pt-3
                                          flex items-center justify-between gap-2
                                        "
                                          >
                                            <div
                                              onClick={() =>
                                                employee &&
                                                openProfile(employee)
                                              }
                                              className="flex items-center gap-2 min-w-0 cursor-pointer hover:opacity-70 transition"
                                            >
                                              <div
                                                className="w-7 h-7 shrink-0
                                              rounded-full bg-[#EAE8FF]
                                              text-[#635BDB] flex items-center
                                              justify-center text-xs font-semibold overflow-hidden
                                            "
                                              >
                                                {employee?.profile_image ? (
                                                  <img
                                                    src={employee.profile_image}
                                                    alt={`${employee.name} ${employee.last_name}`}
                                                    className="w-full h-full rounded-full object-cover"
                                                    onError={(e) => {
                                                      e.currentTarget.style.display =
                                                        "none";
                                                    }}
                                                  />
                                                ) : (
                                                  `${employee?.name?.charAt(0) ?? ""}${employee?.last_name?.charAt(0) ?? ""}` || (
                                                    <UserRound size={16} />
                                                  )
                                                )}
                                              </div>

                                              <span className="text-xs text-gray-500 dark:text-gray-400 truncate">
                                                {employee
                                                  ? `${employee.name} ${employee.last_name}`
                                                  : "ไม่ระบุผู้รับผิดชอบ"}
                                              </span>
                                            </div>

                                            <div className="flex items-center gap-1 text-gray-400 shrink-0">
                                              <CalendarDays size={13} />

                                              <span className="text-xs">
                                                {dayjs(task.dueDate).format(
                                                  "MMM D",
                                                )}
                                              </span>
                                            </div>
                                          </div>
                                        </article>
                                      </DraggableTask>
                                    )}
                                  </>
                                );
                              })}

                              {columnTasks.length === 0 && (
                                <div className="flex flex-col items-center justify-center text-gray-400 py-8 gap-2">
                                  <ClipboardList size={28} strokeWidth={1.5} />
                                  <span className="text-xs">
                                    {t("ไม่มีงาน")}
                                  </span>
                                </div>
                              )}
                            </>
                          )}
                        </div>
                      </DroppableColumn>
                    </div>
                  </section>
                );
              })}
            </div>

            {/* Drag Preview */}
            {createPortal(
              <DragOverlay
                dropAnimation={{
                  duration: 250,
                  easing: "ease",
                }}
              >
                {activeTask ? (
                  <div
                    className="
                  bg-white dark:bg-[#29293D]
                  rounded-xl p-4 shadow-xl
                  border-2 border-[#635BDB]
                  rotate-2 scale-105
                "
                  >
                    <span
                      className={`text-xs font-medium px-2 py-1 rounded-md ${priorityStyles[activeTask.priority]}`}
                    >
                      {activeTask.priority}
                    </span>

                    <h4 className="font-semibold text-sm text-gray-800 dark:text-white mt-3">
                      {activeTask.title}
                    </h4>

                    <p className="text-xs text-gray-400 mt-1">
                      {activeTask.description}
                    </p>
                  </div>
                ) : null}
              </DragOverlay>,
              document.body,
            )}
          </DndContext>
        </div>

        {/*TAB: PROFILE */}
        {selectedEmployee && (
          <aside
            className={`
            w-full lg:w-3/12
            lg:shrink-0
            lg:sticky lg:top-5
            bg-white dark:bg-[#1C1C2E]
            ${
              isMobile
                ? "border-0 rounded-none shadow-none"
                : "border border-gray-200 dark:border-gray-700 rounded-2xl shadow-sm"
            }
            overflow-hidden
          `}
          >
            <div
              className="
              flex items-center justify-between
              lg:pt-4 lg:px-4 md:pt-4 md:px-4
              dark:border-gray-700
              "
            >
              {isMobile && (
                <button
                  type="button"
                  onClick={closeProfile}
                  className="text-gray-400 hover:text-red-500"
                  aria-label="Back"
                >
                  <ChevronLeft size={30} />
                </button>
              )}
              {!isMobile && (
                <button
                  type="button"
                  onClick={closeProfile}
                  className="text-gray-400 hover:text-red-500"
                  aria-label="Close profile"
                >
                  <X size={20} />
                </button>
              )}
            </div>

            <div className="px-4 max-h-[calc(100vh-100px)] overflow-y-auto">
              <Profile
                employee={selectedEmployee}
                tasks={tasks}
                teamAverageCycleTime={teamAverageCycleTime}
                selectedPeriod="4weeks"
              />
            </div>
          </aside>
        )}
      </div>

      {/* Create / Edit Modal */}
      <Modal
        title={editingTask ? t("editTask") : t("addTask")}
        open={isModalOpen}
        onCancel={closeModal}
        onOk={handleSave}
        okText={t("บันทึก")}
        cancelText={t("cancel")}
        confirmLoading={saving}
        okButtonProps={{
          disabled: !isFormValid,
          style: {
            backgroundColor: isFormValid ? "#635BDB" : "#E5E3F7",
            color: isFormValid ? "#FFFFFF" : "#A5A1C9",
          },
        }}
        destroyOnHidden
      >
        <Form
          form={form}
          layout="vertical"
          className="mt-5"
          requiredMark={false}
          onFieldsChange={() => {
            const values = form.getFieldsValue();

            const requiredFields = [
              "title",
              "status",
              "priority",
              "assignee",
              "dueDate",
            ];

            const isValid = requiredFields.every((field) => {
              const value = values[field];

              return value !== undefined && value !== null && value !== "";
            });

            setIsFormValid(isValid);
          }}
        >
          <Form.Item
            label={t("หัวข้อ")}
            name="title"
            rules={[
              { required: true, message: "กรุณากรอกหัวข้อ" },
              { max: 100, message: "Maximum 100 characters" },
            ]}
          >
            <Input
              placeholder={t("ระบุหัวข้อ")}
              maxLength={100}
              className="h-[38px]"
            />
          </Form.Item>

          <Form.Item label={t("description")} name="description">
            <TextArea rows={5} placeholder={t("ระบุรายละเอียด")} />
          </Form.Item>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Form.Item
              label={t("status")}
              name="status"
              rules={[{ required: true, message: "กรุณาเลือกสถานะ" }]}
            >
              <Select
                options={statusOptions}
                placeholder={t("เลือก")}
                className="h-[38px]"
              />
            </Form.Item>

            <Form.Item
              label={t("priority")}
              name="priority"
              rules={[{ required: true, message: "กรุณาเลือกความสำคัญ" }]}
            >
              <Select
                options={priorityOptions}
                placeholder={t("เลือก")}
                className="h-[38px]"
              />
            </Form.Item>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Form.Item
              label={t("ผู้รับผิดชอบ")}
              name="assignee"
              rules={[{ required: true, message: "กรุณาเลือกผู้รับผิดชอบ" }]}
            >
              <Select
                placeholder={t("เลือก")}
                options={employeeOptions}
                className="h-[38px]"
              />
            </Form.Item>

            <Form.Item
              label={t("วันที่ครบกำหนด")}
              name="dueDate"
              rules={[{ required: true, message: "กรุณาเลือกวันที่ครบกำหนด" }]}
            >
              <DatePicker
                className="w-full h-[38px]"
                format="YYYY-MM-DD"
                placeholder={t("เลือก")}
              />
            </Form.Item>
          </div>
        </Form>
      </Modal>
    </div>
  );
}
