
import { Sun, Moon, Languages } from "lucide-react";

import { useTheme } from "../contexts/ThemeContext";
import { useLanguage } from "../contexts/LanguageContext";

export default function SettingPage() {
  const { theme, toggleTheme } = useTheme();
  const { language, setLanguage, t } = useLanguage();

  return (
    <div className="max-w-3xl mx-auto space-y-6">

      <div>
        <h1 className="text-2xl font-bold text-[#25243A] dark:text-white">
          {t("settings")}
        </h1>

        <p className="text-sm text-gray-500 mt-1">
          ตั้งค่าการใช้งานแอปพลิเคชัน
        </p>
      </div>

      {/* Appearance */}
      <section className="bg-white dark:bg-[#1C1C2E]
        rounded-2xl p-5 md:p-6 space-y-5">

        <div className="flex items-center gap-3">
          <Sun size={20} className="text-[#635BDB]" />

          <div>
            <h2 className="font-semibold text-gray-800 dark:text-white">
              Appearance
            </h2>

            <p className="text-xs text-gray-500">
              เลือกธีมที่ต้องการใช้งาน
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">

          {/* Light Mode */}
          <button
            type="button"
            onClick={() => {
              if (theme !== "light") toggleTheme();
            }}
            className={`flex flex-col items-center gap-3
              p-4 rounded-xl border-2 transition
              ${
                theme === "light"
                  ? "border-[#635BDB] bg-[#F7F6FF]"
                  : "border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800"
              }`}
          >
            <Sun
              size={24}
              className={theme === "light"
                ? "text-[#635BDB]"
                : "text-gray-400"}
            />

            <span className={`text-sm font-medium ${
              theme === "light"
                ? "text-[#635BDB]"
                : "text-gray-600 dark:text-gray-300"
            }`}>
              {t("light")}
            </span>
          </button>

          {/* Dark Mode */}
          <button
            type="button"
            onClick={() => {
              if (theme !== "dark") toggleTheme();
            }}
            className={`flex flex-col items-center gap-3
              p-4 rounded-xl border-2 transition
              ${
                theme === "dark"
                  ? "border-[#635BDB] bg-[#302C52]"
                  : "border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800"
              }`}
          >
            <Moon
              size={24}
              className={theme === "dark"
                ? "text-[#A49EFF]"
                : "text-gray-400"}
            />

            <span className={`text-sm font-medium ${
              theme === "dark"
                ? "text-[#A49EFF]"
                : "text-gray-600 dark:text-gray-300"
            }`}>
              {t("dark")}
            </span>
          </button>

        </div>
      </section>

      {/* Language */}
      {/* <section className="bg-white dark:bg-[#1C1C2E]
        rounded-2xl p-5 md:p-6 space-y-5"> */}

        {/* <div className="flex items-center gap-3">
          <Languages size={20} className="text-[#635BDB]" />

          <div>
            <h2 className="font-semibold text-gray-800 dark:text-white">
              Language
            </h2>

            <p className="text-xs text-gray-500">
              เลือกภาษาที่ต้องการใช้งาน
            </p>
          </div>
        </div> */}

        {/* <div className="space-y-2"> */}

          {/* Thai */}
          {/* <button
            type="button"
            onClick={() => setLanguage("th")}
            className={`w-full flex items-center justify-between
              p-4 rounded-xl border transition
              ${
                language === "th"
                  ? "border-[#635BDB] bg-[#F7F6FF] dark:bg-[#302C52]"
                  : "border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800"
              }`}
          >
            <span className="text-sm font-medium text-gray-700 dark:text-gray-200">
              ภาษาไทย
            </span>

            {language === "th" && (
              <span className="text-[#635BDB] text-sm font-semibold">
                ✓
              </span>
            )}
          </button> */}

          {/* English */}
          {/* <button
            type="button"
            onClick={() => setLanguage("en")}
            className={`w-full flex items-center justify-between
              p-4 rounded-xl border transition
              ${
                language === "en"
                  ? "border-[#635BDB] bg-[#F7F6FF] dark:bg-[#302C52]"
                  : "border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800"
              }`}
          >
            <span className="text-sm font-medium text-gray-700 dark:text-gray-200">
              English
            </span>

            {language === "en" && (
              <span className="text-[#635BDB] text-sm font-semibold">
                ✓
              </span>
            )}
          </button> */}

        {/* </div> */}
      {/* </section> */}

    </div>
  );
}
