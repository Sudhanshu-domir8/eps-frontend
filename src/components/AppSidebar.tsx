import React, { useEffect, useMemo, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { menuItems } from "@/config/menu";
import { hasPermission } from "@/utils/permission";
import { useAuth } from "@/context/AuthContext";
import { LogOut, ChevronDown, ChevronRight } from "lucide-react";

// ─────────────────────────────────────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────────────────────────────────────
interface MenuItem {
  label: string;
  path?: string;
  icon?: React.ElementType;
  permission?: string | number;
}

interface MenuSection {
  section: string;
  items: MenuItem[];
}

interface VisibleSection {
  section: string;
  items: MenuItem[];
}

// ─────────────────────────────────────────────────────────────────────────────
// CORE HELPER — derived from config, longest-path-first to prevent false matches
// e.g. "/hr/attendance" wins over "/hr"
// ─────────────────────────────────────────────────────────────────────────────
function getSectionByPath(
  pathname: string,
  sections: VisibleSection[]
): string | null {
  type Candidate = { section: string; path: string };
  const candidates: Candidate[] = [];

  for (const section of sections) {
    for (const item of section.items) {
      const p = item.path;
      if (!p) continue;
      if (pathname === p || pathname.startsWith(p + "/")) {
        candidates.push({ section: section.section, path: p });
      }
    }
  }

  if (candidates.length === 0) return null;

  // Pick the most specific (longest) matching path
  candidates.sort((a, b) => b.path.length - a.path.length);
  return candidates[0].section;
}

// ─────────────────────────────────────────────────────────────────────────────
// COMPONENT
// ─────────────────────────────────────────────────────────────────────────────
export default function AppSidebar(): JSX.Element {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { clearAuth } = useAuth();

  // ── 1. RBAC-filtered sections (memoized, single source of truth) ──────────
  const visibleSections = useMemo<VisibleSection[]>(() => {
    return ((menuItems as MenuSection[]) || [])
      .map((section) => ({
        section: section.section,
        items: (section.items || []).filter(
          (item) =>
            !item.permission || hasPermission(String(item.permission))
        ),
      }))
      .filter((section) => section.items.length > 0);
  }, []);

  // ── 2. OPEN STATE — initialised from config (no hardcoded map) ────────────
  const [openSection, setOpenSection] = useState<string | null>(() =>
    getSectionByPath(pathname, visibleSections)
  );

  // ── 3. AUTO-OPEN on route change ──────────────────────────────────────────
  useEffect(() => {
    const active = getSectionByPath(pathname, visibleSections);
    if (active) {
      setOpenSection(active);
    }
  }, [pathname, visibleSections]);

  // ── 4. TOGGLE — clicking header opens it; clicking again closes it ────────
  const toggleSection = (sectionName: string) => {
    setOpenSection((prev) => (prev === sectionName ? null : sectionName));
  };

  const handleLogout = () => {
    clearAuth();
    navigate("/login", { replace: true });
  };

  // ─────────────────────────────────────────────────────────────────────────
  // RENDER
  // ─────────────────────────────────────────────────────────────────────────
  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-slate-900 text-slate-200 z-30 flex flex-col border-r border-slate-800 shadow-2xl">

      {/* ── Brand Header ─────────────────────────────────────────────────── */}
      <div className="flex items-center gap-3 px-6 py-5 border-b border-slate-800 shrink-0">
        <div className="w-9 h-9 flex items-center justify-center rounded-lg bg-blue-600 text-white font-bold shadow-lg shadow-blue-900/40">
          EPS
        </div>
        <span className="font-bold text-lg tracking-tight">Admin System</span>
      </div>

      {/* ── Navigation ───────────────────────────────────────────────────── */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1.5 scrollbar-thin scrollbar-thumb-slate-700">
        {visibleSections.map((section) => {
          const isOpen = openSection === section.section;

          return (
            <div key={section.section} className="flex flex-col">

              {/* Section header toggle */}
              <button
                type="button"
                onClick={() => toggleSection(section.section)}
                className={`group w-full flex items-center justify-between px-3 py-2.5 rounded-md transition-all duration-200 ${
                  isOpen ? "bg-slate-800/60" : "hover:bg-slate-800"
                }`}
              >
                <span
                  className={`text-[11px] font-bold uppercase tracking-widest transition-colors ${
                    isOpen
                      ? "text-blue-400"
                      : "text-slate-500 group-hover:text-slate-300"
                  }`}
                >
                  {section.section}
                </span>
                {isOpen ? (
                  <ChevronDown className="w-4 h-4 text-slate-500" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-slate-500" />
                )}
              </button>

              {/* Smooth accordion via CSS Grid */}
              <div
                className={`grid transition-all duration-300 ease-in-out ${
                  isOpen
                    ? "grid-rows-[1fr] opacity-100 mt-1"
                    : "grid-rows-[0fr] opacity-0 overflow-hidden"
                }`}
              >
                <div className="overflow-hidden space-y-1">
                  {section.items.map((item) => {
                    const Icon = item.icon;
                    const to = String(item.path || "");
                    // "end" prevents "/" matching every route
                    const isRoot = to === "/" || to === "/hr";

                    return (
                      <NavLink
                        key={to}
                        to={to}
                        end={isRoot}
                        className={({ isActive }) =>
                          `flex items-center gap-3 px-4 py-2.5 rounded-md text-sm font-medium transition-all ml-1 ${
                            isActive
                              ? "bg-blue-600 text-white shadow-md shadow-blue-900/30"
                              : "text-slate-400 hover:text-slate-100 hover:bg-slate-800"
                          }`
                        }
                      >
                        {Icon ? (
                          <Icon className="w-4 h-4 shrink-0" />
                        ) : (
                          <div className="w-1 h-1 rounded-full bg-current opacity-50 ml-1.5" />
                        )}
                        <span className="truncate">{item.label}</span>
                      </NavLink>
                    );
                  })}
                </div>
              </div>

            </div>
          );
        })}
      </nav>

      {/* ── Logout ───────────────────────────────────────────────────────── */}
      <div className="p-3 border-t border-slate-800 bg-slate-900 shrink-0">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-4 py-3 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all text-sm font-semibold"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout System</span>
        </button>
      </div>

    </aside>
  );
}