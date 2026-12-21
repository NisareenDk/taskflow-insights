import { useDroppable } from "@dnd-kit/core";
import type { TaskStatus } from "../../types/task";

interface DroppableColumnProps {
  id: TaskStatus;
  children: React.ReactNode;
  // isOver?: boolean;
}

export function DroppableColumn({ id, children }: DroppableColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: `column-${id}`,
    data: {
      type: "Column",
      status: id,
    },
  });

  return (
    <div
      ref={setNodeRef}
      className={`
        min-h-64 rounded-xl p-2
        transition-all duration-200
        ${
          isOver
            ? "bg-[#EAE8FF] dark:bg-[#35334F] ring-2 ring-[#635BDB] ring-inset"
            : ""
        }
      `}
    >
      {children}

      {isOver && (
        <div
          className="
            min-h-20 mt-3 rounded-xl
            border-2 border-dashed
            border-[#635BDB]
            bg-[#635BDB]/10
            flex items-center justify-center
            text-xs font-medium text-[#635BDB]
            animate-pulse
          "
        >
          ย้ายมาที่นี่
        </div>
      )}
    </div>
  );
}
