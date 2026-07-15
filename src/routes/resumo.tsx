import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AppShell } from "@/components/AppShell";
import { PageHeader } from "@/components/form-controls";
import { useDB, useHydrated } from "@/lib/hooks";
import { loadDB } from "@/lib/storage";
import { Sparkles, Copy, Check, Loader2, RefreshCw } from "lucide-react";
import { toast, Toaster } from "sonner";

export const Route = createFileRoute("/resumo")({
  head: () => ({
    meta: [
      { title: "Resumo para a consulta — Girassol" },
      {
        name: "description",
        content: "A IA organiza seus registros em um resumo claro para levar ao médico.",
      },
    ],
  }),
  component: ResumoPage,
});

function ResumoPage() {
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

  return (
    <AppShell>
      <Toaster position="top-center" />
      <PageHeader
        title="Resumo para a consulta"
        subtitle="A IA organiza seus registros em um texto claro para você levar ao médico."
      />

      {hydrated && !hasData && (
        <div className="soft-card p-8 text-center">
          <Sparkles className="mx-auto h-8 w-8 text-muted-foreground" />
          <p className="mt-3 font-display text-lg font-semibold">Ainda não há registros suficientes</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Registre sintomas, sono ou alimentação para gerar um resumo.
          </p>
        </div>
      )}

      {hydrated && hasData && (
        <>
          <div className="soft-card flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-display text-lg font-semibold">Gerar resumo inteligente</p>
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
                  {copied ? <Check className="h-4 w-4 text-primary" /> : <Copy className="h-4 w-4" />}
                  {copied ? "Copiado" : "Copiar"}
                </button>
              </div>
              <div className="whitespace-pre-wrap text-sm leading-relaxed text-foreground">
                {summary}
              </div>
              <p className="mt-6 rounded-xl bg-warm p-3 text-xs text-warm-foreground">
                Resumo gerado por IA a partir dos seus autorregistros. Não substitui avaliação médica.
              </p>
            </div>
          )}
        </>
      )}
    </AppShell>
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
    const bleedingDays = recentSymptoms.filter((s) => s.bleeding !== "none").length;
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
        `  · ${s.date}: dor ${s.pain}/10, humor ${s.mood}/5, energia ${s.energy}/5${extra ? " (" + extra + ")" : ""}${s.notes ? " — " + s.notes : ""}`,
      );
    });
    lines.push("");
  }

  if (db.sleep.length) {
    const recent = [...db.sleep].slice(0, 10);
    const avgH = recent.reduce((a, s) => a + s.hours, 0) / recent.length;
    lines.push("SONO:");
    lines.push(`- Média de horas (últimos ${recent.length}): ${avgH.toFixed(1)}h`);
    lines.push("");
  }

  if (db.food.length) {
    const triggers = new Map<string, number>();
    db.food.forEach((f) => f.triggers.forEach((t) => triggers.set(t, (triggers.get(t) ?? 0) + 1)));
    const topTriggers = [...triggers.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
    lines.push("ALIMENTAÇÃO:");
    lines.push(`- Refeições registradas: ${db.food.length}`);
    if (topTriggers.length)
      lines.push(`- Gatilhos mais frequentes: ${topTriggers.map(([t, n]) => `${t} (${n}x)`).join(", ")}`);
    lines.push("");
  }

  if (db.exercise.length) {
    const recent = [...db.exercise].slice(0, 10);
    const totalMin = recent.reduce((a, e) => a + e.minutes, 0);
    lines.push("EXERCÍCIOS:");
    lines.push(`- Sessões registradas: ${db.exercise.length} · Total recente: ${totalMin} min`);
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
