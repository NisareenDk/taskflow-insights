
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ConfigProvider, theme as antdTheme } from "antd";

import { ThemeProvider, useTheme } from "./contexts/ThemeContext";
import { LanguageProvider } from "./contexts/LanguageContext";

import MainLayout from "./components/layout/MainLayout";
import TaskBoardPage from "./pages/TaskBoardPage";

function AppContent() {
  const { theme } = useTheme();

  return (
    <ConfigProvider
      theme={{
        algorithm:
          theme === "dark"
            ? antdTheme.darkAlgorithm
            : antdTheme.defaultAlgorithm,
        token: {
          colorPrimary: "#635BDB",
          borderRadius: 10,
        },
      }}
    >
      <BrowserRouter>
        <Routes>
          <Route element={<MainLayout />}>
            <Route path="/" element={<TaskBoardPage />} />
            {/* <Route path="/people" element={<PeopleInsightsPage />} /> */}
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
