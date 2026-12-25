
import { Skeleton } from "antd";

interface TaskCardSkeletonProps {
  isMobile?: boolean;
}

export default function TaskCardSkeleton({
  isMobile = false,
}: TaskCardSkeletonProps) {
  return (
    <div
      className="
        bg-white dark:bg-[#29293D]
        rounded-xl p-4 shadow-sm
        border border-gray-100 dark:border-gray-700
      "
    >
      {/* Title */}
      <Skeleton.Input active size="small" className="!w-2/3" />

      {/* Description */}
      <div className="mt-3">
        <Skeleton
          active
          title={false}
          paragraph={{
            rows: isMobile ? 1 : 2,
            width: ["100%", "70%"],
          }}
        />
      </div>

      {/* Footer */}
      <div className="flex justify-between items-center mt-3">
        <div className="flex items-center gap-2">
          <Skeleton.Avatar active size={28} />
          {!isMobile && (
            <Skeleton.Input active size="small" />
          )}
        </div>

        {/* <Skeleton.Button active size="small" /> */}
      </div>
    </div>
  );
}
