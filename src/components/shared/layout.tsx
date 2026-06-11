import React from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

export function SidebarItem({ href, icon, label, active = false }: any) {
  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
        active
          ? "bg-blue-600 text-white"
          : "text-zinc-500 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
      )}
    >
      {icon}
      <span>{label}</span>
    </Link>
  );
}

export function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen bg-background text-foreground">
      <aside className="w-64 border-r border-border bg-zinc-50 dark:bg-zinc-950 p-4 flex flex-col gap-6">
        <div className="flex items-center gap-2 px-2 py-4">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">C</div>
          <span className="font-bold text-lg tracking-tight">Compliance AI</span>
        </div>

        <nav className="flex flex-col gap-1">
          <SidebarItem href="/dashboard" icon={<span>🏠</span>} label="Dashboard" active />
          <SidebarItem href="/scans" icon={<span>🔍</span>} label="Scan History" />
          <SidebarItem href="/settings" icon={<span>⚙️</span>} label="Settings" />
        </nav>
      </aside>
      <main className="flex-1 overflow-y-auto p-8">
        {children}
      </main>
    </div>
  );
}
