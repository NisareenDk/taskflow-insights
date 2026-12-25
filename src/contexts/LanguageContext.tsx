
import { createContext, useContext, useState, type ReactNode } from "react";

type Language = "en" | "th";

type LanguageContextType = {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: string) => string;
};

const translations: Record<Language, Record<string, string>> = {
  en: {
    taskBoard: "Task Board",
    peopleInsights: "People Insights",
    settings: "Settings",
    search: "Search tasks...",
    addTask: "Add Task",
    editTask: "Edit Task",
    title: "Title",
    description: "Description",
    priority: "Priority",
    status: "Status",
    save: "Save",
    cancel: "Cancel",
    theme: "Theme",
    language: "Language",
  },
  th: {
    taskBoard: "Task Board",
    peopleInsights: "People Insights",
    // peopleInsights: "ข้อมูลบุคลากร",
    settings: "ตั้งค่า",
    search: "ค้นหางาน...",
    addTask: "เพิ่มงาน",
    editTask: "แก้ไขงาน",
    title: "หัวข้อ",
    description: "รายละเอียด",
    priority: "ความสำคัญ",
    status: "สถานะ",
    save: "บันทึก",
    cancel: "ยกเลิก",
    theme: "ธีม",
    language: "ภาษา",
  },
};

const LanguageContext = createContext<LanguageContextType | undefined>(
  undefined
);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem("language");
    return saved === "th" ? "th" : "en";
  });

  const setLanguage = (value: Language) => {
    setLanguageState(value);
    localStorage.setItem("language", value);
  };

  const t = (key: string) => translations[language][key] ?? key;

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);

  if (!context) {
    throw new Error("useLanguage must be used within LanguageProvider");
  }

  return context;
}
