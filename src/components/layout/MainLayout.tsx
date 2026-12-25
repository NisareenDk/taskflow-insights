import { Outlet } from "react-router-dom";

import Sidebar from "./Sidebar";
import TopBar from "./TopBar";
import MobileNav from "./MobileNav";

export default function MainLayout() {
  return (
    <div className="flex min-h-screen bg-[var(--app-bg)] transition-colors">
      <Sidebar />

      <div className="flex-1 min-w-0">
        <div className="hidden md:block">
          <TopBar />
        </div>

        <main className="p-5 pb-24 md:p-4 md:pb-8 border-0 outline-none">
          <Outlet />
        </main>
      </div>

      <div className="md:hidden">
        <MobileNav />
      </div>
    </div>
  );
}
