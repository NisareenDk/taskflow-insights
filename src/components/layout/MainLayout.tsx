
import { Outlet } from "react-router-dom";

import Sidebar from "./Sidebar";
import TopBar from "./TopBar";

export default function MainLayout() {
  return (
    <div className="flex min-h-screen bg-[#F7F7FB]
      dark:bg-[#131321] transition-colors">

      <Sidebar />

      <div className="flex-1 min-w-0">

        <TopBar />

        <main className="p-5 md:p-8">
          <Outlet />
        </main>

      </div>
    </div>
  );
}
