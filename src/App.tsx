import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ConfigProvider, theme as antdTheme } from "antd";

import { ThemeProvider, useTheme } from "./contexts/ThemeContext";
import { LanguageProvider } from "./contexts/LanguageContext";

import MainLayout from "./components/layout/MainLayout";
import TaskBoardPage from "./pages/TaskBoardPage";
import PeopleInsightsPage from "./pages/PeopleInsightsPage";
import SettingPage from "./pages/SettingPage";

function AppContent() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  return (
    <ConfigProvider
      theme={{
        algorithm:
          theme === "dark"
            ? antdTheme.darkAlgorithm
            : antdTheme.defaultAlgorithm,
        token: {
          fontFamily: "'Noto Sans Thai', sans-serif",
          colorPrimary: "#635BDB",
          borderRadius: 10,

          colorBgBase: isDark ? "#1C1C2E" : "#FFFFFF",
          colorBgContainer: isDark ? "#29293D" : "#FFFFFF",
          colorBgElevated: isDark ? "#29293D" : "#FFFFFF",

          colorText: isDark ? "#FFFFFF" : "#1F2937",
          colorTextSecondary: isDark ? "#A1A1B5" : "#6B7280",

          colorBorder: isDark ? "#3A3A50" : "#E5E7EB",
        },
      }}
    >
      <BrowserRouter>
        <Routes>
          <Route element={<MainLayout />}>
            <Route path="/" element={<TaskBoardPage />} />
            <Route path="/people" element={<PeopleInsightsPage />} />
            <Route path="/settings" element={<SettingPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ConfigProvider>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AppContent />
      </LanguageProvider>
    </ThemeProvider>
  );
}
