import { useEffect, useState } from "react";
import { message } from "antd";

import PeopleInsight from "../components/people/PeopleInsight.tsx";
import type { Task } from "../types/task";

import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
} from "../services/taskService";

export default function PeopleInsightsPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadTasks = async () => {
      try {
        const data = await getTasks();
        setTasks(data);
      } catch {
        message.error("Unable to load tasks");
      } finally {
        setLoading(false);
      }
    };

    loadTasks();
  }, []);

  const handleCreate = async (data: Omit<Task, "id">) => {
    const newTask = await createTask(data);
    setTasks((prev) => [...prev, newTask]);
  };

  const handleUpdate = async (
    id: number,
    data: Partial<Task>
  ) => {
    const updatedTask = await updateTask(id, data);

    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? updatedTask : task
      )
    );
  };

  const handleDelete = async (id: number) => {
    await deleteTask(id);

    setTasks((prev) =>
      prev.filter((task) => task.id !== id)
    );
  };

  // if (loading) {
  //   return (
  //     <div className="flex justify-center items-center min-h-64">
  //       <Spin size="large" />
  //     </div>
  //   );
  // }

  return (
    <PeopleInsight
      tasks={tasks}
      loading={loading}
      onCreate={handleCreate}
      onUpdate={handleUpdate}
      onDelete={handleDelete}
    />
  );
}
