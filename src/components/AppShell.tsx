import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  NotebookPen,
  CalendarDays,
  Pill,
  FileText,
  BookOpen,
  Bell,
  Flower2,
} from "lucide-react";
import type { ReactNode } from "react";

const nav = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/diario", label: "Diário", icon: NotebookPen },
  { to: "/calendario", label: "Calendário", icon: CalendarDays },
  { to: "/medicacoes", label: "Medicações", icon: Pill },
  { to: "/relatorio", label: "Relatório", icon: FileText },
  { to: "/biblioteca", label: "Biblioteca", icon: BookOpen },
  { to: "/alertas", label: "Alertas", icon: Bell },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-sidebar-border bg-sidebar px-5 py-6 lg:flex">
        <Link to="/" className="mb-8 flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-primary text-primary-foreground">
            <Flower2 className="h-5 w-5" />
          </span>
          <div className="leading-tight">
            <div className="font-display text-lg font-semibold">Petala</div>
            <div className="text-xs text-muted-foreground">Cuidando de você</div>
          </div>
        </Link>
        <nav className="flex flex-1 flex-col gap-1">
          {nav.map(({ to, label, icon: Icon }) => {
            const active = pathname === to;
            return (
              <Link
                key={to}
                to={to}
                className={
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors " +
                  (active
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-sidebar-foreground hover:bg-warm")
                }
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-4 rounded-2xl bg-warm p-4 text-xs text-warm-foreground">
          <p className="font-medium">Protótipo Petala</p>
          <p className="mt-1 text-muted-foreground">
            Dados salvos apenas no seu navegador.
          </p>
        </div>
      </aside>

      {/* Mobile top nav */}
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-border bg-background/80 px-4 py-3 backdrop-blur lg:hidden">
        <Link to="/" className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-primary text-primary-foreground">
            <Flower2 className="h-4 w-4" />
          </span>
          <span className="font-display text-base font-semibold">Petala</span>
        </Link>
      </header>

      <main className="lg:pl-64">
        <div className="mx-auto max-w-6xl px-4 py-6 pb-24 lg:px-10 lg:py-10">
          {children}
        </div>
      </main>

      {/* Mobile bottom nav */}
      <nav className="fixed inset-x-0 bottom-0 z-30 flex justify-around border-t border-border bg-background/95 py-2 backdrop-blur lg:hidden">
        {nav.slice(0, 5).map(({ to, label, icon: Icon }) => {
          const active = pathname === to;
          return (
            <Link
              key={to}
              to={to}
              className={
                "flex flex-col items-center gap-0.5 rounded-lg px-3 py-1.5 text-[10px] " +
                (active ? "text-primary" : "text-muted-foreground")
              }
            >
              <Icon className="h-5 w-5" />
              {label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
