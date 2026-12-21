
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Settings,
} from "lucide-react";

import { useLanguage } from "../../contexts/LanguageContext";

export default function Sidebar() {
  const { t } = useLanguage();

  const menus = [
    {
      label: t("taskBoard"),
      path: "/",
      icon: LayoutDashboard,
    },
    {
      label: t("peopleInsights"),
      path: "/people",
      icon: Users,
    },
    {
      label: t("settings"),
      path: "/settings",
      icon: Settings,
    },
  ];

  return (
    <aside className="hidden md:flex w-64 shrink-0 flex-col
      bg-white dark:bg-[#1C1C2E]
      border-r border-gray-100 dark:border-gray-800 p-6">

      <h1 className="text-2xl font-bold text-[#635BDB] mb-10">
        Taskflow
      </h1>

      <nav className="space-y-2">
        {menus.map((menu) => {
          const Icon = menu.icon;

          return (
            <NavLink
              key={menu.path}
              to={menu.path}
              end={menu.path === "/"}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl
                font-medium transition ${
                  isActive
                    ? "bg-[#F0EFFF] text-[#635BDB] dark:bg-[#302C52]"
                    : "text-gray-500 hover:bg-gray-50 dark:text-gray-400 dark:hover:bg-gray-800"
                }`
              }
            >
              <Icon size={19} />
              {menu.label}
            </NavLink>
          );
        })}
      </nav>

      <div className="mt-auto bg-[#F7F6FF] dark:bg-[#29263F]
        rounded-xl p-4">
        <p className="text-sm font-semibold text-gray-800 dark:text-white">
          {t("taskflowInsights")}
        </p>

        <p className="text-xs text-gray-500 mt-1">
          {t("manageTeam")}
        </p>
      </div>
    </aside>
  );
}
