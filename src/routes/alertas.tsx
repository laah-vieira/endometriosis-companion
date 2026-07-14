import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { useDB, useHydrated } from "@/lib/hooks";
import { AlertTriangle, BellRing, CalendarClock, HeartPulse, Sparkles } from "lucide-react";
import type { ReactNode } from "react";

export const Route = createFileRoute("/alertas")({
  head: () => ({
    meta: [
      { title: "Alertas inteligentes — Girassol" },
      { name: "description", content: "Padrões e lembretes personalizados a partir dos seus registros." },
    ],
  }),
  component: AlertasPage,
});

interface Alert {
  level: "info" | "warning" | "danger";
  icon: ReactNode;
  title: string;
  description: string;
}

function AlertasPage() {
  const hydrated = useHydrated();
  const db = useDB();

  const alerts: Alert[] = [];

  // 5+ dias seguidos de dor intensa
  const sorted = [...db.symptoms].sort((a, b) => (a.date < b.date ? -1 : 1));
  let streak = 0;
  let maxStreak = 0;
  sorted.forEach((s) => {
    if (s.pain >= 6) {
      streak++;
      maxStreak = Math.max(maxStreak, streak);
    } else streak = 0;
  });
  if (maxStreak >= 5) {
    alerts.push({
      level: "danger",
      icon: <AlertTriangle className="h-5 w-5" />,
      title: `Você registrou dor intensa por ${maxStreak} dias consecutivos`,
      description: "Considere entrar em contato com sua médica para reavaliar o tratamento.",
    });
  }

  // sem registro há N dias
  const last = sorted[sorted.length - 1];
  if (last) {
    const days = Math.floor((Date.now() - new Date(last.date).getTime()) / 86400000);
    if (days >= 20) {
      alerts.push({
        level: "info",
        icon: <HeartPulse className="h-5 w-5" />,
        title: `Há ${days} dias você não registra sintomas`,
        description: "Que tal fazer um check-in rápido no seu diário?",
      });
    }
  }

  // consulta próxima
  const t = new Date().toISOString().slice(0, 10);
  db.appointments.forEach((a) => {
    const diff = Math.round((new Date(a.date).getTime() - new Date(t).getTime()) / 86400000);
    if (diff === 1) {
      alerts.push({
        level: "warning",
        icon: <CalendarClock className="h-5 w-5" />,
        title: "Sua consulta é amanhã",
        description: `${a.title}${a.doctor ? " · " + a.doctor : ""}${a.time ? " às " + a.time : ""}.`,
      });
    } else if (diff >= 0 && diff <= 7) {
      alerts.push({
        level: "info",
        icon: <CalendarClock className="h-5 w-5" />,
        title: `Consulta em ${diff} dia(s)`,
        description: `${a.title}${a.doctor ? " · " + a.doctor : ""}.`,
      });
    }
  });

  // média de dor alta últimos 7
  const last7 = sorted.slice(-7);
  if (last7.length >= 3) {
    const avg = last7.reduce((a, x) => a + x.pain, 0) / last7.length;
    if (avg >= 6) {
      alerts.push({
        level: "warning",
        icon: <Sparkles className="h-5 w-5" />,
        title: `Média de dor alta na última semana (${avg.toFixed(1)}/10)`,
        description: "Considere práticas de alívio da biblioteca e reforce hidratação e descanso.",
      });
    }
  }

  return (
    <AppShell>
      <header className="mb-6">
        <h1 className="font-display text-3xl font-semibold lg:text-4xl">Alertas</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Padrões detectados nos seus registros.
        </p>
      </header>

      <div className="space-y-3">
        {hydrated && alerts.length === 0 && (
          <div className="soft-card p-10 text-center">
            <BellRing className="mx-auto h-8 w-8 text-muted-foreground" />
            <p className="mt-3 font-display text-lg font-semibold">Tudo tranquilo por aqui</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Continue registrando seus sintomas para receber alertas personalizados.
            </p>
          </div>
        )}
        {alerts.map((a, i) => (
          <div
            key={i}
            className={
              "soft-card flex items-start gap-4 p-5 " +
              (a.level === "danger"
                ? "border-destructive/40 bg-destructive/5"
                : a.level === "warning"
                  ? "border-amber-300 bg-amber-50"
                  : "")
            }
          >
            <div
              className={
                "grid h-11 w-11 shrink-0 place-items-center rounded-full " +
                (a.level === "danger"
                  ? "bg-destructive text-destructive-foreground"
                  : a.level === "warning"
                    ? "bg-amber-500 text-white"
                    : "bg-primary text-primary-foreground")
              }
            >
              {a.icon}
            </div>
            <div>
              <p className="font-display text-base font-semibold">{a.title}</p>
              <p className="mt-1 text-sm text-muted-foreground">{a.description}</p>
            </div>
          </div>
        ))}
      </div>
    </AppShell>
  );
}
