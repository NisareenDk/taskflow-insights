import { notification } from "antd";
import { CheckCircle2, AlertCircle } from "lucide-react";

type ToastType = "success" | "error";

interface ToastProps {
  type: ToastType;
  description: string;
  title?: string;
}

export const showToast = ({
  type,
  description,
  title,
}: ToastProps) => {
  notification.open({
    message: (
      <span className="font-semibold text-gray-800 dark:text-white">
        {title ??
          (type === "success"
            ? "ดำเนินการสำเร็จ"
            : "เกิดข้อผิดพลาด")}
      </span>
    ),
    description: (
      <span className="text-sm text-gray-500 dark:text-gray-400">
        {description}
      </span>
    ),
    icon:
      type === "success" ? (
        <CheckCircle2 size={22} className="text-green-500" />
      ) : (
        <AlertCircle size={22} className="text-red-500" />
      ),
    placement: "top",
    duration: 2.5,
    showProgress: true,
    style: {
      margin: "0 auto",
      borderRadius: 16,
      overflow: "hidden",
    },
  });
};
