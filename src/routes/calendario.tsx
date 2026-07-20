import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { useDB, useHydrated } from "@/lib/hooks";
import { updateDB, uid } from "@/lib/storage";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";

export const Route = createFileRoute("/calendario")({
  head: () => ({
    meta: [
      { title: "Calendário menstrual — Girassol" },
      { name: "description", content: "Acompanhe menstruação, ovulação, sintomas e consultas." },
    ],
  }),
  component: CalendarioPage,
});

function SunflowerDot({ petalColor, title }: { petalColor: string; title: string }) {
  return (
    <svg viewBox="0 0 12 12" width="9" height="9" aria-label={title}>
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
        <ellipse
          key={a}
          cx="6"
          cy="2.3"
          rx="1.1"
          ry="1.8"
          fill={petalColor}
          transform={`rotate(${a} 6 6)`}
        />
      ))}
      <circle cx="6" cy="6" r="2.1" fill="#3d1a00" />
    </svg>
  );
}

function Legend({ swatch, label, round, petalColor }: { swatch?: string; label: string; round?: boolean; petalColor?: string }) {
  return (
    <div className="flex items-center gap-1.5">
      {petalColor ? (
        <SunflowerDot petalColor={petalColor} title={label} />
      ) : (
        <span className={(round ? "h-2 w-2 rounded-full " : "h-3 w-3 rounded ") + swatch} />
      )}
      {label}
    </div>
  );
}

function CalendarioPage() {
  const hydrated = useHydrated();
  const db = useDB();
  const [cursor, setCursor] = useState(() => {
    const d = new Date();
    return { year: d.getFullYear(), month: d.getMonth() };
  });

  const days = useMemo(() => buildMonth(cursor.year, cursor.month), [cursor]);

  const symptomDates = new Set(db.symptoms.map((s) => s.date));
  const periodDates = new Set<string>();
  const ovulationDates = new Set<string>();
  db.periods.forEach((p) => {
    const end = p.end ?? p.start;
    for (let d = new Date(p.start); d <= new Date(end); d.setDate(d.getDate() + 1)) {
      periodDates.add(d.toISOString().slice(0, 10));
    }
    // Ovulation ~14 days after period start
    const ov = new Date(p.start);
    ov.setDate(ov.getDate() + 14);
    ovulationDates.add(ov.toISOString().slice(0, 10));
  });
  const medDates = new Set(db.medLogs.map((m) => m.date));
  const apptDates = new Set(db.appointments.map((a) => a.date));

  const monthName = new Date(cursor.year, cursor.month, 1).toLocaleDateString("pt-BR", {
    month: "long", year: "numeric",
  });

  const startPeriod = () => {
    const iso = new Date().toISOString().slice(0, 10);
    updateDB((db) => ({
      ...db,
      periods: [{ id: uid(), start: iso }, ...db.periods],
    }));
  };

  return (
    <AppShell>
      <header className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold lg:text-4xl">Calendário</h1>
          <p className="mt-1 text-sm text-muted-foreground">Ciclo e sintomas em um só lugar.</p>
        </div>
        <button
          onClick={startPeriod}
          className="inline-flex items-center gap-2 rounded-2xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground shadow-sm"
        >
          <Plus className="h-4 w-4" /> Iniciou menstruação
        </button>
      </header>

      <div className="soft-card p-4 lg:p-6">
        <div className="mb-4 flex items-center justify-between">
          <button
            onClick={() => setCursor(shiftMonth(cursor, -1))}
            className="rounded-lg p-2 hover:bg-warm"
            aria-label="Mês anterior"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <h2 className="font-display text-xl font-semibold capitalize">{monthName}</h2>
          <button
            onClick={() => setCursor(shiftMonth(cursor, 1))}
            className="rounded-lg p-2 hover:bg-warm"
            aria-label="Próximo mês"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center text-[11px] uppercase tracking-wide text-muted-foreground">
          {["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"].map((d) => (
            <div key={d} className="py-2">{d}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {days.map((d, i) => {
            if (!d) return <div key={i} className="aspect-square" />;
            const iso = d.iso;
            const isPeriod = hydrated && periodDates.has(iso);
            const isOv = hydrated && ovulationDates.has(iso);
            const isSymp = hydrated && symptomDates.has(iso);
            const isMed = hydrated && medDates.has(iso);
            const isAppt = hydrated && apptDates.has(iso);
            const isToday = iso === new Date().toISOString().slice(0, 10);
            return (
              <div
                key={i}
                className={
                  "relative aspect-square rounded-xl border p-1.5 text-xs " +
                  (isPeriod
                    ? "border-primary bg-primary/15"
                    : isOv
                      ? "border-secondary bg-secondary/40"
                      : "border-border bg-background")
                }
              >
                <span className={"font-medium " + (isToday ? "text-primary" : "")}>{d.day}</span>
                <div className="absolute bottom-1 left-1 right-1 flex flex-wrap gap-0.5">
                  {isSymp && <SunflowerDot petalColor="#7c5035" title="Sintomas" />}
                  {isMed && <SunflowerDot petalColor="#10b981" title="Medicação" />}
                  {isAppt && <SunflowerDot petalColor="#f59e0b" title="Consulta" />}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-6 flex flex-wrap gap-4 text-xs text-muted-foreground">
          <Legend swatch="bg-primary/40 border border-primary" label="Menstruação" />
          <Legend swatch="bg-secondary/60 border border-secondary" label="Ovulação estimada" />
          <Legend petalColor="#7c5035" label="Sintomas" />
          <Legend petalColor="#10b981" label="Medicação" />
          <Legend petalColor="#f59e0b" label="Consulta" />
        </div>
      </div>
    </AppShell>
  );
}

function shiftMonth(c: { year: number; month: number }, delta: number) {
  const d = new Date(c.year, c.month + delta, 1);
  return { year: d.getFullYear(), month: d.getMonth() };
}

function buildMonth(year: number, month: number) {
  const first = new Date(year, month, 1);
  const last = new Date(year, month + 1, 0);
  const cells: ({ day: number; iso: string } | null)[] = [];
  for (let i = 0; i < first.getDay(); i++) cells.push(null);
  for (let d = 1; d <= last.getDate(); d++) {
    const date = new Date(year, month, d);
    cells.push({ day: d, iso: date.toISOString().slice(0, 10) });
  }
  return cells;
}
