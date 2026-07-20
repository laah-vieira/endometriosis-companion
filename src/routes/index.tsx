import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { useDB, useHydrated } from "@/lib/hooks";
import { ensureSeed } from "@/lib/seed";
import { today } from "@/lib/storage";
import {
  Activity,
  CalendarHeart,
  Stethoscope,
  ArrowRight,
  Droplets,
  Wind,
  Frown,
  Lightbulb,
} from "lucide-react";

export const Route = createFileRoute("/")({
  component: Dashboard,
});

const DICAS: { categoria: string; texto: string; cor: string }[] = [
  {
    categoria: "Alimentação",
    texto: "Alimentos anti-inflamatórios como cúrcuma, gengibre e vegetais verde-escuros podem ajudar a reduzir as cólicas.",
    cor: "bg-emerald-50 border-emerald-200 text-emerald-800",
  },
  {
    categoria: "Movimento",
    texto: "Caminhadas leves de 20 minutos liberam endorfinas e podem aliviar a dor pélvica crônica.",
    cor: "bg-sky-50 border-sky-200 text-sky-800",
  },
  {
    categoria: "Sono",
    texto: "Dormir entre 7 e 9 horas regula o cortisol — o que pode diminuir a inflamação e a sensibilidade à dor.",
    cor: "bg-violet-50 border-violet-200 text-violet-800",
  },
  {
    categoria: "Mente",
    texto: "Técnicas de respiração profunda ativam o sistema nervoso parassimpático e reduzem a percepção da dor.",
    cor: "bg-amber-50 border-amber-200 text-amber-800",
  },
  {
    categoria: "Hidratação",
    texto: "Beber ao menos 2 litros de água por dia ajuda a reduzir o inchaço e a retenção associados ao ciclo.",
    cor: "bg-cyan-50 border-cyan-200 text-cyan-800",
  },
  {
    categoria: "Consulta",
    texto: "Registre todos os sintomas — intensidade, horário e gatilhos — para levar mais dados à sua próxima consulta.",
    cor: "bg-rose-50 border-rose-200 text-rose-800",
  },
  {
    categoria: "Calor",
    texto: "Compressa quente na região pélvica por 15–20 minutos relaxa a musculatura e alivia espasmos.",
    cor: "bg-orange-50 border-orange-200 text-orange-800",
  },
];

function InsightsDoDia() {
  const dayIndex = new Date().getDay();
  const dicas = [
    DICAS[dayIndex % DICAS.length],
    DICAS[(dayIndex + 2) % DICAS.length],
    DICAS[(dayIndex + 4) % DICAS.length],
  ];

  return (
    <section className="mt-8">
      <div className="mb-3 flex items-center gap-2">
        <Lightbulb className="h-5 w-5 text-primary" />
        <h2 className="font-display text-xl font-semibold">Insights & dicas do dia</h2>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {dicas.map((dica, i) => (
          <div key={i} className={"rounded-2xl border p-4 " + dica.cor}>
            <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide opacity-70">
              {dica.categoria}
            </p>
            <p className="text-sm leading-relaxed">{dica.texto}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

// Cores do tema em hex para uso no react-gauge-component
const GAUGE_COLORS = {
  bad:      "#e05252", // vermelho quente
  moderate: "#d4900a", // âmbar dourado (alinhado ao primary do tema)
  good:     "#4a9e6b", // verde-oliva suave
  pointer:  "#5c3a0f", // marrom sunflower-center (≈ foreground do tema)
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type GaugeComponentType = React.ComponentType<any>;

function ControlGauge({ score }: { score: number }) {
  const [GaugeComp, setGaugeComp] = useState<GaugeComponentType | null>(null);

  // Carrega a biblioteca apenas no cliente — ela é incompatível com SSR
  useEffect(() => {
    import("react-gauge-component").then((mod) => {
      setGaugeComp(() => mod.default as GaugeComponentType);
    });
  }, []);

  const accentColor =
    score < 34 ? GAUGE_COLORS.bad : score < 67 ? GAUGE_COLORS.moderate : GAUGE_COLORS.good;

  const description =
    score < 34
      ? "Sintomas frequentes — atenção redobrada"
      : score < 67
        ? "Em observação — progresso em andamento"
        : "Bom controle — continue assim!";

  return (
    <div className="flex flex-col items-center">
      {GaugeComp ? (
        <GaugeComp
          value={score}
          type="semicircle"
          minValue={0}
          maxValue={100}
          marginInPercent={{ top: 0.06, bottom: 0.0, left: 0.07, right: 0.07 }}
          arc={{
            gradient: true,
            width: 0.22,
            padding: 0.003,
            cornerRadius: 4,
            subArcs: [
              { limit: 33,  color: GAUGE_COLORS.bad,      showTick: false },
              { limit: 66,  color: GAUGE_COLORS.moderate, showTick: false },
              { limit: 100, color: GAUGE_COLORS.good,     showTick: false },
            ],
            effects: {
              innerShadow: true,
              dropShadow: { dx: 0, dy: 2, blur: 6, color: "rgba(0,0,0,0.18)", opacity: 0.18 },
            },
          }}
          pointer={{
            type: "needle",
            color: GAUGE_COLORS.pointer,
            length: 0.72,
            width: 18,
            elastic: true,
          }}
          labels={{
            valueLabel: {
              formatTextValue: (v: number) => `${Math.round(v)}`,
              style: {
                fontSize: "52px",
                fill: accentColor,
                fontFamily: "Fraunces, Georgia, serif",
                fontWeight: "700",
                textShadow: "none",
                filter: "none",
              },
              maxDecimalDigits: 0,
            },
            tickLabels: { hideMinMax: true, ticks: [] },
          }}
          style={{ width: "100%", maxWidth: 340 }}
          fadeInAnimation
        />
      ) : (
        <div className="flex h-[180px] w-full max-w-[340px] items-end justify-center pb-6">
          <span className="font-display text-5xl font-bold text-muted-foreground/30">—</span>
        </div>
      )}

      <p
        className="mt-1 text-base font-semibold text-center"
        style={{ color: GaugeComp ? accentColor : undefined }}
      >
        {GaugeComp ? description : "\u00a0"}
      </p>
      <p className="mt-0.5 text-xs text-muted-foreground">
        Índice de 0 a 100 · baseado nos últimos 7 dias
      </p>
    </div>
  );
}

function Dashboard() {
  useEffect(() => {
    ensureSeed();
  }, []);
  const hydrated = useHydrated();
  const db = useDB();

  const t = today();
  const todayEntry = db.symptoms.find((s) => s.date === t);
  const recent = [...db.symptoms].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 4);

  const nextPeriod = useMemo(() => {
    if (db.periods.length === 0) return null;
    // Predict next start = last start + 28 days
    const last = [...db.periods].sort((a, b) => (a.start < b.start ? 1 : -1))[0];
    const d = new Date(last.start);
    d.setDate(d.getDate() + 28);
    return d;
  }, [db.periods]);

  const nextAppt = useMemo(() => {
    const upcoming = db.appointments
      .filter((a) => a.date >= t)
      .sort((a, b) => (a.date < b.date ? -1 : 1));
    return upcoming[0] ?? null;
  }, [db.appointments, t]);

  const controlScore = useMemo(() => {
    if (!hydrated) return { score: 50, painPct: 50, sleepPct: 50, moodPct: 50 };
    const sevenAgo = new Date();
    sevenAgo.setDate(sevenAgo.getDate() - 7);
    const sevenAgoStr = sevenAgo.toISOString().slice(0, 10);
    const recentSymps = db.symptoms.filter((s) => s.date >= sevenAgoStr);
    const recentSleep = db.sleep.filter((s) => s.date >= sevenAgoStr);
    const painPct =
      recentSymps.length > 0
        ? Math.round(
            ((10 - recentSymps.reduce((sum, s) => sum + s.pain, 0) / recentSymps.length) / 10) * 100,
          )
        : 50;
    const sleepPct =
      recentSleep.length > 0
        ? Math.round(
            ((recentSleep.reduce((sum, s) => sum + s.quality, 0) / recentSleep.length - 1) / 4) * 100,
          )
        : 50;
    const moodPct =
      recentSymps.length > 0
        ? Math.round(
            ((recentSymps.reduce((sum, s) => sum + s.mood, 0) / recentSymps.length - 1) / 4) * 100,
          )
        : 50;
    const score = Math.round(painPct * 0.5 + sleepPct * 0.3 + moodPct * 0.2);
    return { score, painPct, sleepPct, moodPct };
  }, [db.symptoms, db.sleep, hydrated]);

  const painToday = todayEntry?.pain ?? null;
  const painColor =
    painToday === null
      ? "text-muted-foreground"
      : painToday <= 3
        ? "text-emerald-600"
        : painToday <= 6
          ? "text-amber-600"
          : "text-destructive";

  return (
    <AppShell>
      <header className="mb-8">
        <p className="text-sm text-muted-foreground">
          {new Date().toLocaleDateString("pt-BR", {
            weekday: "long",
            day: "numeric",
            month: "long",
          })}
        </p>
        <h1 className="mt-1 font-display text-3xl font-semibold lg:text-4xl">
          Como você está hoje?
        </h1>
      </header>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card
          title="Dor de hoje"
          icon={<Activity className="h-4 w-4" />}
          accent="primary"
        >
          {hydrated ? (
            painToday === null ? (
              <div>
                <p className="text-2xl font-semibold text-muted-foreground">—</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Ainda não registrado
                </p>
              </div>
            ) : (
              <div>
                <p className={"font-display text-4xl font-semibold " + painColor}>
                  {painToday}
                  <span className="text-lg text-muted-foreground">/10</span>
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {painToday <= 3
                    ? "Dor leve"
                    : painToday <= 6
                      ? "Dor moderada"
                      : "Dor intensa"}
                </p>
              </div>
            )
          ) : (
            <p className="text-2xl">—</p>
          )}
        </Card>

        <Card
          title="Próxima menstruação"
          icon={<Droplets className="h-4 w-4" />}
        >
          {hydrated && nextPeriod ? (
            <div>
              <p className="font-display text-2xl font-semibold">
                {nextPeriod.toLocaleDateString("pt-BR", {
                  day: "2-digit",
                  month: "short",
                })}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                em {Math.max(0, Math.round((nextPeriod.getTime() - Date.now()) / 86400000))} dias
              </p>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Registre um ciclo</p>
          )}
        </Card>

        <Card
          title="Próxima consulta"
          icon={<Stethoscope className="h-4 w-4" />}
        >
          {hydrated && nextAppt ? (
            <div>
              <p className="font-display text-2xl font-semibold">
                {new Date(nextAppt.date).toLocaleDateString("pt-BR", {
                  day: "2-digit",
                  month: "short",
                })}
              </p>
              <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">
                {nextAppt.doctor ?? nextAppt.title}
              </p>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Nenhuma agendada</p>
          )}
        </Card>

        <Card
          title="Últimos 7 dias"
          icon={<CalendarHeart className="h-4 w-4" />}
        >
          <MiniBars data={last7DaysPain(db.symptoms)} />
        </Card>
      </section>

      {/* Índice de Controle — full width acima dos sintomas */}
      <section className="mt-8">
        <h2 className="mb-3 font-display text-xl font-semibold">
          Índice de Controle da Endometriose
        </h2>
        <div className="soft-card p-5 sm:p-6">
          <ControlGauge score={controlScore.score} />
        </div>
      </section>

      {/* Sintomas recentes */}
      <section className="mt-6">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold">Sintomas recentes</h2>
          <Link
            to="/diario"
            className="text-sm text-primary hover:underline flex items-center gap-1"
          >
            Ver diário <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="soft-card divide-y divide-border">
          {hydrated && recent.length === 0 ? (
            <div className="p-6 text-sm text-muted-foreground">
              Nenhum sintoma registrado ainda.
            </div>
          ) : (
            recent.map((s) => (
              <div key={s.id} className="flex items-center gap-4 p-4">
                <div className="grid h-11 w-11 place-items-center rounded-full bg-secondary text-secondary-foreground">
                  <span className="font-display text-lg font-semibold">{s.pain}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">
                    {new Date(s.date + "T00:00").toLocaleDateString("pt-BR", {
                      weekday: "short",
                      day: "2-digit",
                      month: "short",
                    })}
                  </p>
                  <div className="mt-1 flex flex-wrap gap-1.5 text-[11px] text-muted-foreground">
                    {s.bloating && <Chip icon={<Wind className="h-3 w-3" />}>Inchaço</Chip>}
                    {s.nausea && <Chip>Náusea</Chip>}
                    {s.bleeding !== "none" && (
                      <Chip icon={<Droplets className="h-3 w-3" />}>Sangramento</Chip>
                    )}
                    {s.mood <= 2 && <Chip icon={<Frown className="h-3 w-3" />}>Humor baixo</Chip>}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      <InsightsDoDia />
    </AppShell>
  );
}

function Card({
  title,
  icon,
  children,
  accent,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  accent?: "primary";
}) {
  return (
    <div className="soft-card p-5">
      <div className="mb-3 flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
        <span
          className={
            "grid h-7 w-7 place-items-center rounded-full " +
            (accent === "primary"
              ? "bg-primary text-primary-foreground"
              : "bg-secondary text-secondary-foreground")
          }
        >
          {icon}
        </span>
        {title}
      </div>
      {children}
    </div>
  );
}

function Chip({ children, icon }: { children: React.ReactNode; icon?: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-warm px-2 py-0.5">
      {icon}
      {children}
    </span>
  );
}

function last7DaysPain(symptoms: { date: string; pain: number }[]) {
  const days: { label: string; value: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const iso = d.toISOString().slice(0, 10);
    const s = symptoms.find((x) => x.date === iso);
    days.push({
      label: d.toLocaleDateString("pt-BR", { weekday: "narrow" }),
      value: s?.pain ?? 0,
    });
  }
  return days;
}

function MiniBars({ data }: { data: { label: string; value: number }[] }) {
  return (
    <div className="flex items-end gap-1.5 h-14">
      {data.map((d, i) => (
        <div key={i} className="flex flex-1 flex-col items-center gap-1">
          <div
            className="w-full rounded-t bg-primary/80"
            style={{ height: `${(d.value / 10) * 100}%`, minHeight: 2 }}
          />
          <span className="text-[9px] text-muted-foreground">{d.label}</span>
        </div>
      ))}
    </div>
  );
}
