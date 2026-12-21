
import { Moon, Sun, Languages } from "lucide-react";

import { useTheme } from "../../contexts/ThemeContext.tsx";
import { useLanguage } from "../../contexts/LanguageContext.tsx";

export default function TopBar() {
  const { theme, toggleTheme } = useTheme();
  const { language, setLanguage, t } = useLanguage();

  return (
    <header
      className="h-16 px-5 md:px-8 flex items-center
        justify-between border-b border-gray-100
        dark:border-gray-800 bg-white dark:bg-[#1C1C2E]"
    >
      <h2 className="font-semibold text-gray-800 dark:text-white">
        Taskflow
      </h2>

      <div className="flex items-center gap-3">
        {/* Language Switch */}
        <button
          type="button"
          onClick={() =>
            setLanguage(language === "en" ? "th" : "en")
          }
          className="flex items-center gap-2 px-3 py-2
            rounded-lg text-sm text-gray-600
            hover:bg-gray-100 dark:text-gray-300
            dark:hover:bg-gray-800 transition"
          title={t("language")}
          aria-label={t("language")}
        >
          <Languages size={18} />
          <span className="font-medium">
            {language.toUpperCase()}
          </span>
        </button>

        {/* Dark / Light Mode */}
        <button
          type="button"
          onClick={toggleTheme}
          className="p-2.5 rounded-lg text-gray-600
            hover:bg-gray-100 dark:text-gray-300
            dark:hover:bg-gray-800 transition"
          title={theme === "light" ? t("dark") : t("light")}
          aria-label={theme === "light" ? t("dark") : t("light")}
        >
          {theme === "light" ? (
            <Moon size={19} />
          ) : (
            <Sun size={19} />
          )}
        </button>
      </div>
    </header>
  );
}
