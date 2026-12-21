import { useState } from "react";
import {
  Modal,
  Form,
  Input,
  Select,
  DatePicker,
  Popconfirm,
  message,
} from "antd";

import {
  Plus,
  Search,
  Pencil,
  Trash2,
  CalendarDays,
  MoreHorizontal,
  UserRound,
} from "lucide-react";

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
  onCreate,
  onUpdate,
  onDelete,
}: TaskBoardProps) {
  const { t } = useLanguage();
  const { theme } = useTheme();

  const [activeTask, setActiveTask] = useState<Task | null>(null);

  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm();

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
    setIsModalOpen(false);
    setEditingTask(null);
    form.resetFields();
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
        message.success("Task updated successfully!");
      } else {
        await onCreate(taskData);
        message.success("Task created successfully!");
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
      message.success("Task deleted successfully!");
    } catch {
      message.error("Unable to delete task");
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

    const task = active.data.current?.task as Task;

    const newStatus = over.data.current?.status as TaskStatus;

    if (!task || !newStatus) return;

    if (task.status === newStatus) return;

    try {
      await onUpdate(task.id, {
        status: newStatus,
      });

      message.success("Task moved successfully!");
    } catch {
      message.error("Unable to move task");
    }
  };

  const handleDragCancel = () => {
    setActiveTask(null);
  };

  return (
    <div className="min-h-screen">
      {/* Page Header */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <p className="text-sm text-gray-400 mb-1">{t("workspace")}</p>

          <h1 className="text-2xl font-bold text-[#25243A] dark:text-white">
            {t("taskBoard")}
          </h1>

          <p className="text-sm text-gray-500 mt-1">{t("manageTasks")}</p>
        </div>

        <button
          onClick={openCreate}
          className="flex items-center justify-center gap-2
            bg-[#635BDB] hover:bg-[#5149C6] text-white
            px-5 py-3 rounded-xl text-sm font-medium
          "
        >
          <Plus size={18} />
          {t("addTask")}
        </button>
      </header>

      {/* Search */}
      <div className="flex gap-3 mb-6">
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
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 items-start">
          {columns.map((column) => {
            const columnTasks = filteredTasks.filter(
              (task) => task.status === column.id,
            );

            return (
              <section
                key={column.id}
                className="bg-[#F0F0F6] dark:bg-[#1C1C2E] rounded-2xl p-3 min-h-64"
              >
                <div className="flex items-center justify-between px-2 py-2 mb-3">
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

                  <MoreHorizontal size={20} className="text-gray-400" />
                </div>

                <DroppableColumn id={column.id}>
                  <div className="space-y-3">
                    {columnTasks.map((task) => {
                      const employee = getAssignee(task.assignee);

                      return (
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
                                  title="Delete this task?"
                                  description="This action cannot be undone."
                                  okText="Delete"
                                  cancelText="Cancel"
                                  okButtonProps={{ danger: true }}
                                  onConfirm={() => handleDelete(task.id)}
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
                              <div className="flex items-center gap-2 min-w-0">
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
                                        e.currentTarget.style.display = "none";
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
                                  {dayjs(task.dueDate).format("MMM D")}
                                </span>
                              </div>
                            </div>
                          </article>
                        </DraggableTask>
                      );
                    })}

                    {columnTasks.length === 0 && (
                      <div className="text-center text-xs text-gray-400 py-8">
                        {t("noTasks")}
                      </div>
                    )}
                  </div>
                </DroppableColumn>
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
          style: { backgroundColor: "#635BDB" },
        }}
        destroyOnHidden
        styles={{
          container: {
            backgroundColor: theme === "dark" ? "#29293D" : "#fff",
            color: theme === "dark" ? "#fff" : "#222",
          },
        }}
      >
        <Form
          form={form}
          layout="vertical"
          className="mt-5"
          requiredMark={false}
        >
          <Form.Item
            label={t("หัวข้อ")}
            name="title"
            rules={[
              { required: true, message: "Please enter task title" },
              { max: 100, message: "Maximum 100 characters" },
            ]}
          >
            <Input placeholder={t("ระบุหัวข้อ")} maxLength={100} />
          </Form.Item>

          <Form.Item label={t("description")} name="description">
            <TextArea rows={3} placeholder={t("ระบุรายละเอียด")} />
          </Form.Item>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Form.Item
              label={t("status")}
              name="status"
              rules={[{ required: true }]}
            >
              <Select options={statusOptions} placeholder={t("เลือก")} />
            </Form.Item>

            <Form.Item
              label={t("priority")}
              name="priority"
              rules={[{ required: true }]}
            >
              <Select options={priorityOptions} placeholder={t("เลือก")} />
            </Form.Item>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Form.Item
              label={t("ผู้รับผิดชอบ")}
              name="assignee"
              rules={[{ required: true }]}
            >
              <Select placeholder={t("เลือก")} options={employeeOptions} />
            </Form.Item>

            <Form.Item
              label={t("วันครบกำหนด")}
              name="dueDate"
              rules={[{ required: true }]}
            >
              <DatePicker
                className="w-full"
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
