
import { useMemo } from "react";
import type { Task } from "../../types/task";

interface WorkActivityHeatmapProps {
  data: Task[];
}

const getDateKey = (date: Date) => {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
};

export default function WorkActivityHeatmap({
  data,
}: WorkActivityHeatmapProps) {

  return (
    <div>
        Heat Map
    </div>
  );
}
