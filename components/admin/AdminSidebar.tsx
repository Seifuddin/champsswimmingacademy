
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  Images,
  MessageSquare,
  FileText,
  Waves,
  LogOut,
  Menu,
  X,
  ChevronRight,
  Users,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const navigation = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard },
  { label: "Gallery", href: "/admin/gallery", icon: Images },
  { label: "Enquiries", href: "/admin/enquiries", icon: MessageSquare },
  { label: "Blog", href: "/admin/blog", icon: FileText },
];

type NavigationItem = {
  label: string;
  href: string;
  icon: React.ComponentType<{
    size?: number;
    strokeWidth?: number;
    className?: string;
  }>;
};

type AdminSidebarProps = {
  role: string;
};

export default function AdminSidebar({ role }: AdminSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const supabase = createClient();

  // Only administrators can see the admin management section.
  const visibleNavigation: NavigationItem[] =
    role === "admin"
      ? [
          ...navigation,
          {
            label: "Administrators",
            href: "/admin/users",
            icon: Users,
          },
        ]
      : navigation;

  function isActive(href: string) {
    if (href === "/admin") return pathname === "/admin";

    return pathname === href || pathname.startsWith(`${href}/`);
  }

  async function handleLogout() {
    setLoggingOut(true);

    const { error } = await supabase.auth.signOut();

    if (error) {
      setLoggingOut(false);
      return;
    }

    setMobileOpen(false);
    router.replace("/admin/login");
    router.refresh();
  }

  function renderNavigation(items: NavigationItem[]) {
    return items.map((item) => {
      const Icon = item.icon;
      const active = isActive(item.href);

      return (
        <Link
          key={item.href}
          href={item.href}
          onClick={() => setMobileOpen(false)}
          aria-current={active ? "page" : undefined}
          className={`group flex min-h-12 items-center justify-between rounded-xl px-3.5 transition-all duration-200 ${
            active
              ? "bg-[#143d59] text-white shadow-sm shadow-black/10"
              : "text-slate-400 hover:bg-white/[0.06] hover:text-white"
          }`}
        >
          <span className="flex items-center gap-3">
            <Icon
              size={19}
              strokeWidth={active ? 2.2 : 1.8}
              className={
                active
                  ? "text-cyan-300"
                  : "text-slate-400 group-hover:text-cyan-200"
              }
            />

            <span className="text-[13px] font-medium">
              {item.label}
            </span>
          </span>

          {active && (
            <ChevronRight size={16} className="text-cyan-300" />
          )}
        </Link>
      );
    });
  }

  const sidebarContent = (
    <>
      {/* Brand */}
      <div className="flex h-[76px] shrink-0 items-center gap-3 border-b border-white/[0.08] px-5">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-400 text-[#09283e]">
          <Waves size={21} strokeWidth={2.4} />
        </div>

        <div>
          <p className="text-[13px] font-bold tracking-[0.16em] text-white">
            CHAMPS
          </p>
          <p className="mt-0.5 text-[9px] tracking-[0.16em] text-slate-400">
            SWIMMING ACADEMY
          </p>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto px-4 py-6">
        <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.17em] text-slate-500">
          Workspace
        </p>

        <nav className="space-y-1.5">
          {renderNavigation(visibleNavigation)}
        </nav>

        {/* Workspace status */}
        <div className="mt-8 rounded-xl border border-white/[0.08] bg-white/[0.03] p-3.5">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            <span className="text-xs font-medium text-slate-200">
              Academy workspace
            </span>
          </div>

          <p className="mt-2 text-[11px] leading-5 text-slate-400">
            Manage your academy content and website from one place.
          </p>
        </div>
      </div>

      {/* Sign out */}
      <div className="shrink-0 border-t border-white/[0.08] p-4">
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3.5 text-[13px] font-medium text-slate-400 transition hover:bg-red-500/10 hover:text-red-300 disabled:opacity-50"
        >
          <LogOut size={18} />
          {loggingOut ? "Signing out..." : "Sign out"}
        </button>
      </div>
    </>
  );

  return (
    <>
      {/* Mobile menu trigger */}
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        aria-label="Open admin navigation"
        aria-expanded={mobileOpen}
        className="fixed left-4 top-[88px] z-[60] flex h-12 w-12 items-center justify-center rounded-xl bg-[#0b2033] text-white shadow-lg transition hover:bg-[#143d59] lg:hidden"
      >
        <Menu size={20} />
      </button>

      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[250px] flex-col bg-[#0b2033] lg:flex">
        {sidebarContent}
      </aside>

      {/* Mobile navigation */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <button
            type="button"
            aria-label="Close navigation overlay"
            onClick={() => setMobileOpen(false)}
            className="absolute inset-0 bg-slate-950/65 backdrop-blur-sm"
          />

          <aside className="absolute inset-y-0 left-0 flex w-[290px] max-w-[88vw] flex-col bg-[#0b2033] shadow-2xl animate-in slide-in-from-left duration-200">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation"
              className="absolute right-4 top-5 z-10 flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition hover:bg-white/10 hover:text-white"
            >
              <X size={19} />
            </button>

            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
