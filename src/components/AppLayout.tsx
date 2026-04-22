import React from "react";
import AppSidebar from "./AppSidebar";

interface AppLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
}

const AppLayout: React.FC<AppLayoutProps> = ({
  children,
  title,
  subtitle,
}) => {
  return (
    <div className="flex min-h-screen bg-background text-foreground">

      {/* ✅ SIDEBAR */}
      <AppSidebar />

      {/* ✅ MAIN CONTENT */}
      <div className="flex flex-col flex-1 ml-64">

        {/* ✅ HEADER */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-background px-6">
          <div>
            <h1 className="text-lg font-semibold">{title}</h1>
            {subtitle && (
              <p className="text-sm text-muted-foreground">{subtitle}</p>
            )}
          </div>
        </header>

        {/* ✅ PAGE CONTENT */}
        <main className="flex-1 p-6 overflow-auto">
          {children ? (
            children
          ) : (
            <div className="text-red-500">⚠️ No Content Found</div>
          )}
        </main>

      </div>
    </div>
  );
};

export default AppLayout;