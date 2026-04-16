// =============================================================================
// Layout Component
// Sidebar navigation with lucide-react icons and responsive design
// =============================================================================

import { useState } from "react";
import { Outlet, NavLink } from "react-router-dom";
import { LayoutDashboard, Video, LogOut, Menu, X, Zap } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";

export default function Layout() {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = [
    { to: "/campaigns", icon: LayoutDashboard, label: "Campaigns" },
    { to: "#", icon: Video, label: "Videos", disabled: true },
  ];

  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className="min-h-screen bg-[#0F172A] flex">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={closeSidebar}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-64 bg-[#1E293B] border-r border-[#334155]
                    flex flex-col transition-transform duration-300 lg:translate-x-0
                    ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        {/* Brand */}
        <div className="flex items-center gap-3 px-6 py-5 border-b border-[#334155]">
          <div className="w-9 h-9 bg-[#EF4444] rounded-lg flex items-center justify-center">
            <Zap size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-[#F1F5F9] tracking-tight">
              AdSyncPro
            </h1>
            <p className="text-xs text-[#94A3B8] -mt-0.5">Ad Monitor</p>
          </div>
          {/* Mobile close */}
          <button
            onClick={closeSidebar}
            className="ml-auto lg:hidden p-1 text-[#94A3B8] hover:text-[#F1F5F9]"
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.label}
              to={item.to}
              onClick={closeSidebar}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium
                 transition-colors ${
                   item.disabled
                     ? "text-[#475569] cursor-not-allowed pointer-events-none"
                     : isActive
                       ? "bg-[#EF4444]/10 text-[#EF4444]"
                       : "text-[#94A3B8] hover:bg-[#0F172A] hover:text-[#F1F5F9]"
                 }`
              }
              id={`nav-${item.label.toLowerCase()}`}
            >
              <item.icon size={20} />
              {item.label}
              {item.disabled && (
                <span className="ml-auto text-[10px] uppercase tracking-wider bg-[#334155] text-[#64748B] px-1.5 py-0.5 rounded">
                  Soon
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        {/* User + Logout */}
        <div className="px-3 py-4 border-t border-[#334155]">
          {user && (
            <div className="px-3 py-2 mb-2">
              <p className="text-sm font-medium text-[#F1F5F9] truncate">
                {user.name}
              </p>
              <p className="text-xs text-[#64748B] truncate">{user.email}</p>
            </div>
          )}
          <button
            onClick={logout}
            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium
                       text-[#94A3B8] hover:bg-[#EF4444]/10 hover:text-[#EF4444] transition-colors"
            id="nav-logout"
          >
            <LogOut size={20} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-h-screen">
        {/* Mobile top bar */}
        <header className="lg:hidden sticky top-0 z-20 bg-[#1E293B]/80 backdrop-blur-lg border-b border-[#334155]">
          <div className="flex items-center justify-between px-4 py-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-1.5 rounded-lg text-[#94A3B8] hover:text-[#F1F5F9] hover:bg-[#334155]
                         transition-colors"
              aria-label="Open menu"
              id="mobile-menu-btn"
            >
              <Menu size={22} />
            </button>
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 bg-[#EF4444] rounded-md flex items-center justify-center">
                <Zap size={14} className="text-white" />
              </div>
              <span className="text-sm font-bold text-[#F1F5F9]">AdSyncPro</span>
            </div>
            <div className="w-8" /> {/* spacer for centering */}
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-6 lg:p-8 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
