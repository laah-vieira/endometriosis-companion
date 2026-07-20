import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AppShell } from "@/components/AppShell";
import { useDB, useHydrated } from "@/lib/hooks";
import { loadDB } from "@/lib/storage";
import {
  FileDown,
  FileText,
  Sparkles,
  Copy,
  Check,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { toast, Toaster } from "sonner";

export const Route = createFileRoute("/relatorio")({
  head: () => ({
    meta: [
      { title: "Relatório — Girassol" },
      {
        name: "description",
        content: "Relatório médico e resumo IA para levar à consulta.",
      },
    ],
  }),
  component: RelatorioPage,
});

type Tab = "visao-geral" | "resumo-ia";

function RelatorioPage() {
  const [tab, setTab] = useState<Tab>("visao-geral");

  return (
    <AppShell>
      <Toaster position="top-center" />
      <header className="mb-6">
        <h1 className="font-display text-3xl font-semibold lg:text-4xl">Relatório</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Dados clínicos e resumo inteligente para levar à sua consulta.
        </p>
      </header>

      <div className="mb-6 flex flex-wrap gap-2">
        <TabButton
          active={tab === "visao-geral"}
          onClick={() => setTab("visao-geral")}
          icon={<FileText className="h-4 w-4" />}
        >
          Visão geral
        </TabButton>
        <TabButton
          active={tab === "resumo-ia"}
          onClick={() => setTab("resumo-ia")}
          icon={<Sparkles className="h-4 w-4" />}
        >
          Resumo IA
        </TabButton>
      </div>

      {tab === "visao-geral" && <VisaoGeralTab />}
      {tab === "resumo-ia" && <ResumoIATab />}
    </AppShell>
  );
}

function TabButton({
  active,
  onClick,
  icon,
  children,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors " +
        (active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border bg-background hover:bg-warm")
      }
    >
      {icon}
      {children}
    </button>
  );
}

/* ---------------- Visão geral ---------------- */

function VisaoGeralTab() {
  const hydrated = useHydrated();
  const db = useDB();
  const stats = computeStats(db);

  const download = async () => {
    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF({ unit: "pt", format: "a4" });
    const W = doc.internal.pageSize.getWidth();
    let y = 60;

    doc.setFillColor(240, 180, 40);
    doc.rect(0, 0, W, 90, "F");
    doc.setTextColor(60, 45, 15);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.text("Relatório Girassol", 40, 50);
    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    doc.text(
      "Resumo clínico gerado em " + new Date().toLocaleDateString("pt-BR"),
      40,
      72
    );

    y = 130;
    doc.setTextColor(40, 30, 50);

    const section = (title: string) => {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(14);
      doc.text(title, 40, y);
      y += 18;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(11);
    };
    const line = (label: string, value: string) => {
      doc.text(label + ":", 40, y);
      doc.text(value, 220, y);
      y += 16;
    };

    section("Visão geral");
    line("Período analisado", stats.rangeLabel);
    line("Total de registros", String(stats.total));
    line("Intensidade média da dor", stats.avgPain.toFixed(1) + "/10");
    line("Dias com dor intensa (>=7)", String(stats.severeDays));
    line("Dias com inchaço", String(stats.bloatDays));
    line("Dias com náusea", String(stats.nauseaDays));

    y += 10;
    section("Sintomas mais comuns");
    if (stats.topSymptoms.length === 0) {
      doc.text("Sem registros suficientes.", 40, y);
      y += 16;
    } else {
      stats.topSymptoms.forEach(([name, count]) => {
        line(name, String(count) + " dia(s)");
      });
    }

    y += 10;
    section("Histórico menstrual");
    if (db.periods.length === 0) {
      doc.text("Nenhum ciclo registrado.", 40, y);
      y += 16;
    } else {
      db.periods.slice(0, 6).forEach((p) => {
        line(
          new Date(p.start + "T00:00").toLocaleDateString("pt-BR"),
          p.end
            ? "até " + new Date(p.end + "T00:00").toLocaleDateString("pt-BR")
            : "em andamento"
        );
      });
    }

    y += 10;
    section("Medicamentos em uso");
    if (db.medications.length === 0) {
      doc.text("Nenhuma medicação cadastrada.", 40, y);
      y += 16;
    } else {
      db.medications.forEach((m) => {
        line(m.name + " " + m.dose, m.frequency + " · " + m.times.join(", "));
      });
    }

    if (y > 720) {
      doc.addPage();
      y = 60;
    }
    y += 10;
    section("Diário resumido (últimos 15 registros)");
    db.symptoms
      .slice()
      .sort((a, b) => (a.date < b.date ? 1 : -1))
      .slice(0, 15)
      .forEach((s) => {
        if (y > 780) {
          doc.addPage();
          y = 60;
        }
        const tags = [
          s.bloating && "inchaço",
          s.nausea && "náusea",
          s.bleeding !== "none" && "sangramento",
          s.painSex && "dispareunia",
          s.painPoop && "disquezia",
          s.painPee && "disúria",
        ]
          .filter(Boolean)
          .join(", ");
        doc.text(
          new Date(s.date + "T00:00").toLocaleDateString("pt-BR") +
            "  ·  dor " +
            s.pain +
            "/10" +
            (tags ? "  ·  " + tags : ""),
          40,
          y
        );
        y += 14;
      });

    doc.setFontSize(9);
    doc.setTextColor(130, 120, 130);
    doc.text(
      "Gerado por Girassol — cuidado diário com endometriose",
      40,
      820
    );

    doc.save("relatorio-girassol.pdf");
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr,320px]">
      <div className="soft-card p-6">
        <div className="mb-4 flex items-center gap-2 text-sm font-medium text-muted-foreground">
          <FileText className="h-4 w-4" /> Prévia do relatório
        </div>
        <h2 className="font-display text-2xl font-semibold">
          {hydrated ? stats.rangeLabel : "—"}
        </h2>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat label="Registros" value={String(stats.total)} />
          <Stat label="Dor média" value={stats.avgPain.toFixed(1)} suffix="/10" />
          <Stat label="Dor intensa" value={String(stats.severeDays)} suffix="dias" />
          <Stat label="Inchaço" value={String(stats.bloatDays)} suffix="dias" />
        </div>

        <div className="mt-6">
          <p className="mb-2 text-sm font-medium">Sintomas mais comuns</p>
          <div className="space-y-2">
            {stats.topSymptoms.length === 0 && (
              <p className="text-sm text-muted-foreground">
                Sem dados suficientes.
              </p>
            )}
            {stats.topSymptoms.map(([name, count]) => (
              <div key={name} className="flex items-center gap-3">
                <span className="w-40 text-sm">{name}</span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-warm">
                  <div
                    className="h-full bg-primary"
                    style={{
                      width: `${Math.min(100, (count / Math.max(1, stats.total)) * 100)}%`,
                    }}
                  />
                </div>
                <span className="w-10 text-right text-xs text-muted-foreground">
                  {count}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="soft-card flex h-fit flex-col gap-4 bg-gradient-to-br from-primary to-primary/80 p-6 text-primary-foreground">
        <FileDown className="h-8 w-8" />
        <div>
          <h3 className="font-display text-xl font-semibold">Baixar PDF</h3>
          <p className="mt-1 text-sm opacity-90">
            Um documento organizado com tudo o que você registrou.
          </p>
        </div>
        <button
          onClick={download}
          className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white/95 px-4 py-3 text-sm font-medium text-primary hover:bg-white"
        >
          Gerar relatório
        </button>
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  suffix,
}: {
  label: string;
  value: string;
  suffix?: string;
}) {
  return (
    <div className="rounded-2xl bg-warm p-4">
      <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      <p className="mt-1 font-display text-2xl font-semibold">
        {value}
        {suffix && (
          <span className="ml-1 text-xs text-muted-foreground">{suffix}</span>
        )}
      </p>
    </div>
  );
}

function computeStats(db: ReturnType<typeof useDB>) {
  const s = db.symptoms;
  const total = s.length;
  const avgPain = total ? s.reduce((a, x) => a + x.pain, 0) / total : 0;
  const severeDays = s.filter((x) => x.pain >= 7).length;
  const bloatDays = s.filter((x) => x.bloating).length;
  const nauseaDays = s.filter((x) => x.nausea).length;

  const counters: Record<string, number> = {
    Inchaço: bloatDays,
    Náusea: nauseaDays,
    Sangramento: s.filter((x) => x.bleeding !== "none").length,
    "Dor nas relações": s.filter((x) => x.painSex).length,
    "Dor ao evacuar": s.filter((x) => x.painPoop).length,
    "Dor ao urinar": s.filter((x) => x.painPee).length,
  };
  const topSymptoms = Object.entries(counters)
    .filter(([, v]) => v > 0)
    .sort((a, b) => b[1] - a[1]);

  const dates = s.map((x) => x.date).sort();
  const rangeLabel = dates.length
    ? `${new Date(dates[0] + "T00:00").toLocaleDateString("pt-BR")} — ${new Date(dates[dates.length - 1] + "T00:00").toLocaleDateString("pt-BR")}`
    : "Sem registros";

  return { total, avgPain, severeDays, bloatDays, nauseaDays, topSymptoms, rangeLabel };
}

/* ---------------- Resumo IA ---------------- */

function ResumoIATab() {
  const hydrated = useHydrated();
  const db = useDB();
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const hasData =
    db.symptoms.length > 0 ||
    db.sleep.length > 0 ||
    db.food.length > 0 ||
    db.exercise.length > 0 ||
    db.medications.length > 0;

  const generate = async () => {
    setLoading(true);
    setSummary(null);
    try {
      const res = await fetch("/api/resumo", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ context: buildContext() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Erro");
      setSummary(data.summary);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Não foi possível gerar o resumo.");
    } finally {
      setLoading(false);
    }
  };

  const copy = async () => {
    if (!summary) return;
    await navigator.clipboard.writeText(summary);
    setCopied(true);
    toast.success("Resumo copiado");
    setTimeout(() => setCopied(false), 2000);
  };

  if (hydrated && !hasData) {
    return (
      <div className="soft-card p-8 text-center">
        <Sparkles className="mx-auto h-8 w-8 text-muted-foreground" />
        <p className="mt-3 font-display text-lg font-semibold">
          Ainda não há registros suficientes
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          Registre sintomas, sono ou alimentação para gerar um resumo.
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="soft-card flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-display text-lg font-semibold">
            Gerar resumo inteligente
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Usaremos seus últimos registros para montar um panorama para a consulta.
          </p>
        </div>
        <button
          onClick={generate}
          disabled={loading}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl bg-primary px-5 py-3 font-medium text-primary-foreground shadow-sm transition-transform hover:-translate-y-0.5 disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Gerando...
            </>
          ) : summary ? (
            <>
              <RefreshCw className="h-4 w-4" /> Gerar novamente
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" /> Gerar resumo
            </>
          )}
        </button>
      </div>

      {summary && (
        <div className="soft-card mt-6 p-6 lg:p-8">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-display text-xl font-semibold">
              <Sparkles className="h-5 w-5 text-primary" /> Seu resumo
            </h2>
            <button
              onClick={copy}
              className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-sm hover:bg-warm"
            >
              {copied ? (
                <Check className="h-4 w-4 text-primary" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
              {copied ? "Copiado" : "Copiar"}
            </button>
          </div>
          <div className="whitespace-pre-wrap text-sm leading-relaxed text-foreground">
            {summary}
          </div>
          <p className="mt-6 rounded-xl bg-warm p-3 text-xs text-warm-foreground">
            Resumo gerado por IA a partir dos seus autorregistros. Não substitui
            avaliação médica.
          </p>
        </div>
      )}
    </div>
  );
}

function buildContext(): string {
  const db = loadDB();
  const lines: string[] = [];

  const recentSymptoms = [...db.symptoms]
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, 30);

  if (recentSymptoms.length) {
    const avg =
      recentSymptoms.reduce((a, s) => a + s.pain, 0) / recentSymptoms.length;
    const maxPain = Math.max(...recentSymptoms.map((s) => s.pain));
    const bloatingDays = recentSymptoms.filter((s) => s.bloating).length;
    const nauseaDays = recentSymptoms.filter((s) => s.nausea).length;
    const bleedingDays = recentSymptoms.filter(
      (s) => s.bleeding !== "none"
    ).length;
    lines.push("SINTOMAS (últimos registros):");
    lines.push(`- Total de dias registrados: ${recentSymptoms.length}`);
    lines.push(`- Dor média: ${avg.toFixed(1)}/10 · Dor máxima: ${maxPain}/10`);
    lines.push(`- Dias com inchaço: ${bloatingDays}`);
    lines.push(`- Dias com náusea: ${nauseaDays}`);
    lines.push(`- Dias com sangramento: ${bleedingDays}`);
    recentSymptoms.slice(0, 10).forEach((s) => {
      const extra = [
        s.bloating && "inchaço",
        s.nausea && "náusea",
        s.bleeding !== "none" && "sangramento",
        s.painSex && "dor nas relações",
        s.painPoop && "dor ao evacuar",
        s.painPee && "dor ao urinar",
      ]
        .filter(Boolean)
        .join(", ");
      lines.push(
        `  · ${s.date}: dor ${s.pain}/10, humor ${s.mood}/5, energia ${s.energy}/5${extra ? " (" + extra + ")" : ""}${s.notes ? " — " + s.notes : ""}`
      );
    });
    lines.push("");
  }

  if (db.sleep.length) {
    const recent = [...db.sleep].slice(0, 10);
    const avgH = recent.reduce((a, s) => a + s.hours, 0) / recent.length;
    lines.push("SONO:");
    lines.push(
      `- Média de horas (últimos ${recent.length}): ${avgH.toFixed(1)}h`
    );
    lines.push("");
  }

  if (db.food.length) {
    const triggers = new Map<string, number>();
    db.food.forEach((f) =>
      f.triggers.forEach((t) => triggers.set(t, (triggers.get(t) ?? 0) + 1))
    );
    const topTriggers = [...triggers.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
    lines.push("ALIMENTAÇÃO:");
    lines.push(`- Refeições registradas: ${db.food.length}`);
    if (topTriggers.length)
      lines.push(
        `- Gatilhos mais frequentes: ${topTriggers.map(([t, n]) => `${t} (${n}x)`).join(", ")}`
      );
    lines.push("");
  }

  if (db.exercise.length) {
    const recent = [...db.exercise].slice(0, 10);
    const totalMin = recent.reduce((a, e) => a + e.minutes, 0);
    lines.push("EXERCÍCIOS:");
    lines.push(
      `- Sessões registradas: ${db.exercise.length} · Total recente: ${totalMin} min`
    );
    lines.push("");
  }

  if (db.medications.length) {
    lines.push("MEDICAÇÕES EM USO:");
    db.medications.forEach((m) => {
      lines.push(`- ${m.name} ${m.dose} · ${m.frequency}`);
    });
    lines.push("");
  }

  if (db.surgeries.length) {
    lines.push("HISTÓRICO CIRÚRGICO:");
    db.surgeries.forEach((s) => lines.push(`- ${s.date}: ${s.name}`));
    lines.push("");
  }

  return lines.join("\n").trim();
}
