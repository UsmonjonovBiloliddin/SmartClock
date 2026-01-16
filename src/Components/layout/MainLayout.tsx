import { Outlet } from "react-router-dom";
import { Sidebar } from "./Saidbar";
import { Navbar } from "./Navbar";

export function MainLayout() {
  return (
    <div className="flex">
      <Sidebar />
      <div className="flex-1">
        <Navbar />
        <main className="">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
