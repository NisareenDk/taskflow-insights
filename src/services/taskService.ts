
import { initialTasks } from "../data/mockTasks";

import type {
  Task,
  CreateTaskInput,
  UpdateTaskInput,
} from "../types/task";

const STORAGE_KEY = "taskflow_tasks";

const delay = (ms = 300) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

function initializeDatabase(): Task[] {
  const storedData = localStorage.getItem(STORAGE_KEY);

  if (storedData) {
    try {
      const parsed = JSON.parse(storedData);

      if (Array.isArray(parsed)) {
        return parsed as Task[];
      }
    } catch {
      console.error("Invalid LocalStorage data");
    }
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(initialTasks));
  return initialTasks;
}

function saveTasks(tasks: Task[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

export async function getTasks(): Promise<Task[]> {
  await delay(500);
  return initializeDatabase();
}

export async function createTask(
  input: CreateTaskInput
): Promise<Task> {
  await delay(500);

  const tasks = initializeDatabase();

  const newTask: Task = {
    ...input,
    id: Date.now(),
  };

  saveTasks([...tasks, newTask]);

  return newTask;
}

export async function updateTask(
  id: number,
  input: UpdateTaskInput
): Promise<Task> {
  await delay(500);

  const tasks = initializeDatabase();
  const existingTask = tasks.find((task) => task.id === id);

  if (!existingTask) {
    throw new Error("Task not found");
  }

  const updatedTask: Task = {
    ...existingTask,
    ...input,
    id: existingTask.id,
  };

  saveTasks(
    tasks.map((task) => task.id === id ? updatedTask : task)
  );

  return updatedTask;
}

export async function deleteTask(id: number): Promise<void> {
  await delay(500);

  const tasks = initializeDatabase();

  if (!tasks.some((task) => task.id === id)) {
    throw new Error("Task not found");
  }

  saveTasks(tasks.filter((task) => task.id !== id));
}
