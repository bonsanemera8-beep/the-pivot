"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, LayoutDashboard, Plus, Settings as SettingsIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Progress",
    href: "/progress",
    icon: BarChart3,
  },
  {
    label: "Settings",
    href: "/settings",
    icon: SettingsIcon,
  },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const showNavigation = pathname !== "/onboard";

  if (!showNavigation) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-bg text-fg">
      <div className="mx-auto flex min-h-screen w-full max-w-6xl">
        <aside className="sticky top-0 hidden h-screen w-64 border-r border-border bg-zinc-950/70 p-6 md:flex md:flex-col">
          <p className="text-2xl font-black tracking-tight text-fg">The Pivot</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Stop drifting. Build your exit like an operator.
          </p>

          <nav className="mt-10 space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    active
                      ? "bg-accent/15 text-accent"
                      : "text-muted-foreground hover:bg-muted hover:text-fg",
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </aside>

        <main className="w-full pb-24 md:pb-8">{children}</main>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-zinc-950/95 backdrop-blur md:hidden">
        <div className="mx-auto grid h-16 max-w-lg grid-cols-5 items-center px-2">
          <NavLink
            href="/dashboard"
            label="Dashboard"
            icon={<LayoutDashboard className="h-5 w-5" />}
            active={pathname === "/dashboard"}
          />
          <NavLink
            href="/progress"
            label="Progress"
            icon={<BarChart3 className="h-5 w-5" />}
            active={pathname === "/progress"}
          />
          <div className="flex justify-center">
            <button
              type="button"
              aria-label="Add mission"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-accent/40 bg-accent/10 text-accent"
            >
              <Plus className="h-5 w-5" />
            </button>
          </div>
          <NavLink
            href="/settings"
            label="Settings"
            icon={<SettingsIcon className="h-5 w-5" />}
            active={pathname === "/settings"}
          />
          <div />
        </div>
      </nav>
    </div>
  );
}

function NavLink({
  href,
  label,
  icon,
  active,
}: {
  href: string;
  label: string;
  icon: React.ReactNode;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors",
        active ? "text-accent" : "text-muted-foreground",
      )}
    >
      {icon}
      <span>{label}</span>
    </Link>
  );
}
