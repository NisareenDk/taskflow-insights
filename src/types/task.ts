
export type TaskStatus =
  | "todo"
  | "progress"
  | "review"
  | "done";

export type Priority =
  | "High"
  | "Medium"
  | "Low";

export interface Task {
  id: number;
  title: string;
  description: string;
  status: TaskStatus;
  priority: Priority;
  assignee: number;
  dueDate: string;
  createdAt: string;
  startedAt: string | null;
  completedAt: string | null;
}

export interface WeeklyWorkload {
  weekStart: string;
  weekEnd: string;
  dateRange: string;
  label: string;
  count: number;
  taskIds: number[];
}

export type CreateTaskInput = Omit<Task, "id">;

export type UpdateTaskInput = Partial<CreateTaskInput>;
