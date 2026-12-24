import { useState } from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";

import { useLanguage } from "../../contexts/LanguageContext";

export default function Sidebar() {
  const { t } = useLanguage();
  const [collapsed, setCollapsed] = useState(false);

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
  ];

  return (
    <aside
      className={`hidden md:flex shrink-0 flex-col
        bg-white dark:bg-[#1C1C2E]
        border-r border-gray-100 dark:border-gray-800
        p-4 transition-all duration-300 ease-in-out
        ${collapsed ? "w-20" : "w-52"}`}
    >
      {/* Header */}
      <div
        className={`flex items-center mb-10 ${
          collapsed ? "flex-col gap-5" : "justify-between"
        }`}
      >
        {!collapsed && (
          <h1 className="text-2xl font-bold text-[#635BDB]">TaskFlow</h1>
        )}

        {collapsed && (
          <span className="text-xl font-bold text-[#635BDB]">T</span>
        )}

        <button
          type="button"
          onClick={() => setCollapsed((prev) => !prev)}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="p-2 rounded-lg text-gray-500
            hover:bg-gray-100 dark:hover:bg-gray-800
            transition-colors
          "
        >
          {collapsed ? (
            <PanelLeftOpen size={20} />
          ) : (
            <PanelLeftClose size={20} />
          )}
        </button>
      </div>

      {/* Navigation */}
      <nav className="space-y-2">
        {menus.map((menu) => {
          const Icon = menu.icon;

          return (
            <NavLink
              key={menu.path}
              to={menu.path}
              end={menu.path === "/"}
              title={collapsed ? menu.label : undefined}
              className={({ isActive }) =>
                `flex items-center rounded-xl py-3
                font-medium transition-all duration-200
                ${collapsed ? "justify-center px-0" : "gap-2 px-4"}
                ${
                  isActive
                    ? "bg-[#F0EFFF] text-[#635BDB] dark:bg-[#302C52]"
                    : "text-gray-500 hover:bg-gray-50 dark:text-gray-400 dark:hover:bg-gray-800"
                }`
              }
            >
              <Icon size={19} className="shrink-0" />

              {!collapsed && (
                <span className="whitespace-nowrap">{menu.label}</span>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Footer */}
      {/* <div
        className={`mt-auto bg-[#F7F6FF] dark:bg-[#29263F]
          rounded-xl transition-all duration-300
          ${collapsed ? "p-3 text-center" : "p-4"}`}
        title={collapsed ? t("taskflowInsights") : undefined}
      >
        {!collapsed ? (
          <>
            <p className="text-sm font-semibold text-gray-800 dark:text-white">
              {t("taskflowInsights")}
            </p>

            <p className="text-xs text-gray-500 mt-1">{t("manageTeam")}</p>
          </>
        ) : (
          <span className="text-[#635BDB] font-bold">TF</span>
        )}
      </div> */}
    </aside>
  );
}
