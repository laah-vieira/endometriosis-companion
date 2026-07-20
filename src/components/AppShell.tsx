import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  NotebookPen,
  CalendarDays,
  Pill,
  FileText,
  BookOpen,
  Bell,
  Sun,
  ClipboardPlus,
  Users,
  Stethoscope,
  HeartHandshake,
  Watch,
  X,
} from "lucide-react";
import { type ReactNode, useState, useEffect } from "react";

/** Ícone girassol SVG inline — 8 pétalas + disco central */
function SunflowerIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" xmlns="http://www.w3.org/2000/svg">
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
        <ellipse
          key={deg}
          cx="12" cy="5.2"
          rx="2.1" ry="3.1"
          transform={`rotate(${deg}, 12, 12)`}
          opacity="0.9"
        />
      ))}
      {/* disco externo */}
      <circle cx="12" cy="12" r="4.4" opacity="0.35" />
      {/* disco interno */}
      <circle cx="12" cy="12" r="3" opacity="0.85" />
    </svg>
  );
}

type NavItem = { to: string; label: string; icon: typeof LayoutDashboard };

const sections: { title: string; items: NavItem[] }[] = [
  {
    title: "Meu cuidado",
    items: [
      { to: "/", label: "Dashboard", icon: LayoutDashboard },
      { to: "/diario", label: "Diário", icon: NotebookPen },
      { to: "/calendario", label: "Calendário", icon: CalendarDays },
      { to: "/medicacoes", label: "Medicações", icon: Pill },
      { to: "/saude", label: "Saúde", icon: ClipboardPlus },
    ],
  },
  {
    title: "Insights",
    items: [
      { to: "/relatorio", label: "Relatório", icon: FileText },
      { to: "/alertas", label: "Alertas", icon: Bell },
      { to: "/biblioteca", label: "Biblioteca", icon: BookOpen },
    ],
  },
  {
    title: "Conectar",
    items: [
      { to: "/comunidade", label: "Comunidade", icon: Users },
      { to: "/profissionais", label: "Profissionais", icon: Stethoscope },
      { to: "/acompanhantes", label: "Acompanhantes", icon: HeartHandshake },
      { to: "/dispositivos", label: "Dispositivos", icon: Watch },
    ],
  },
];

const mobileNav: NavItem[] = [
  { to: "/", label: "Início", icon: LayoutDashboard },
  { to: "/diario", label: "Diário", icon: NotebookPen },
  { to: "/calendario", label: "Calendário", icon: CalendarDays },
  { to: "/medicacoes", label: "Medicações", icon: Pill },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [menuOpen, setMenuOpen] = useState(false);

  // Close menu when navigating
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  // Prevent body scroll when menu is open
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [menuOpen]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-sidebar-border bg-sidebar px-5 py-6 lg:flex">
        <Link to="/" className="mb-8 flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-primary text-primary-foreground">
            <SunflowerIcon className="h-5 w-5" />
          </span>
          <div className="leading-tight">
            <div className="font-display text-lg font-semibold">Girassol</div>
            <div className="text-xs text-muted-foreground">Onde o cuidado floresce</div>
          </div>
        </Link>
        <nav className="flex flex-1 flex-col gap-5 overflow-y-auto">
          {sections.map((section) => (
            <div key={section.title}>
              <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                {section.title}
              </p>
              <div className="flex flex-col gap-1">
                {section.items.map(({ to, label, icon: Icon }) => {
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
              </div>
            </div>
          ))}
        </nav>
        <div className="mt-4 rounded-2xl bg-warm p-4 text-xs text-warm-foreground">
          <p className="font-medium">Protótipo Girassol</p>
          <p className="mt-1 text-muted-foreground">
            Dados salvos apenas no seu navegador.
          </p>
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-border bg-background/80 px-4 py-3 backdrop-blur lg:hidden">
        <Link to="/" className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-primary text-primary-foreground">
            <SunflowerIcon className="h-4 w-4" />
          </span>
          <span className="font-display text-base font-semibold">Girassol</span>
        </Link>
      </header>

      <main className="lg:pl-64">
        <div className="mx-auto max-w-6xl px-4 py-6 pb-24 lg:px-10 lg:py-10">
          {children}
        </div>
      </main>

      {/* Mobile bottom nav */}
      <nav className="fixed inset-x-0 bottom-0 z-30 flex border-t border-border bg-background/95 py-2 backdrop-blur lg:hidden">
        {mobileNav.map(({ to, label, icon: Icon }) => {
          const active = pathname === to;
          return (
            <Link
              key={to}
              to={to}
              className={
                "flex flex-1 flex-col items-center gap-0.5 rounded-lg py-1.5 text-[10px] " +
                (active ? "text-primary" : "text-muted-foreground")
              }
            >
              <Icon className="h-5 w-5" />
              {label}
            </Link>
          );
        })}

        {/* "Mais" button — ícone girassol */}
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          className={
            "flex flex-1 flex-col items-center gap-0.5 rounded-lg py-1.5 text-[10px] " +
            (menuOpen ? "text-primary" : "text-muted-foreground")
          }
        >
          <SunflowerIcon className="h-5 w-5" />
          Mais
        </button>
      </nav>

      {/* Full-menu overlay — always in DOM, shown/hidden via CSS */}
      <div
        className="lg:hidden"
        style={{
          pointerEvents: menuOpen ? "auto" : "none",
          visibility: menuOpen ? "visible" : "hidden",
        }}
      >
        {/* Backdrop */}
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm transition-opacity duration-200"
          style={{ opacity: menuOpen ? 1 : 0 }}
          onClick={() => setMenuOpen(false)}
        />

        {/* Slide-up drawer */}
        <div
          className="fixed inset-x-0 bottom-0 z-50 rounded-t-2xl border-t border-border bg-background transition-transform duration-300"
          style={{
            maxHeight: "80dvh",
            transform: menuOpen ? "translateY(0)" : "translateY(100%)",
          }}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-4">
            <div className="flex items-center gap-2.5">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-primary text-primary-foreground">
                <Sun className="h-4 w-4" />
              </span>
              <span className="font-display text-base font-semibold">Menu</span>
            </div>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              className="rounded-lg p-1.5 text-muted-foreground hover:bg-warm"
              aria-label="Fechar menu"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Scrollable nav sections */}
          <nav className="overflow-y-auto px-4 pb-8" style={{ maxHeight: "calc(80dvh - 72px)" }}>
            {sections.map((section) => (
              <div key={section.title} className="mb-5">
                <p className="mb-1.5 px-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                  {section.title}
                </p>
                <div className="flex flex-col gap-0.5">
                  {section.items.map(({ to, label, icon: Icon }) => {
                    const active = pathname === to;
                    return (
                      <Link
                        key={to}
                        to={to}
                        className={
                          "flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors " +
                          (active
                            ? "bg-primary text-primary-foreground"
                            : "text-foreground hover:bg-warm")
                        }
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        {label}
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
        </div>
      </div>
    </div>
  );
}
