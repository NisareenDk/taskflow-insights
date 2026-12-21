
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
}

export type CreateTaskInput = Omit<Task, "id">;

export type UpdateTaskInput = Partial<CreateTaskInput>;
