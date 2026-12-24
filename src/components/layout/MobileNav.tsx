import { NavLink } from "react-router-dom";
import { LayoutDashboard, Users, Settings } from "lucide-react";

import { useLanguage } from "../../contexts/LanguageContext";

export default function MobileNav() {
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
    <nav
      className="md:hidden fixed bottom-0 inset-x-0 z-50
        grid grid-cols-3
        bg-white dark:bg-[#1C1C2E]
        border-t border-gray-100 dark:border-gray-800
        pb-[env(safe-area-inset-bottom)]"
    >
      {menus.map((menu) => {
        const Icon = menu.icon;

        return (
          <NavLink
            key={menu.path}
            to={menu.path}
            end={menu.path === "/"}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-1
              py-3 transition-colors
              ${
                isActive
                  ? "text-[#635BDB]"
                  : "text-gray-400 hover:text-gray-600 dark:text-gray-500"
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon size={22} strokeWidth={isActive ? 2.5 : 2} />

                <span className="text-xs font-medium">{menu.label}</span>
              </>
            )}
          </NavLink>
        );
      })}
    </nav>
  );
}
