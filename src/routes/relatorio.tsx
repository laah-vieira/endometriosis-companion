import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { useDB, useHydrated } from "@/lib/hooks";
import { FileDown, FileText } from "lucide-react";

export const Route = createFileRoute("/relatorio")({
  head: () => ({
    meta: [
      { title: "Relatório médico — Girassol" },
      { name: "description", content: "Gere um PDF completo para levar à consulta." },
    ],
  }),
  component: RelatorioPage,
});

function RelatorioPage() {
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
      40, 72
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
      doc.text("Sem registros suficientes.", 40, y); y += 16;
    } else {
      stats.topSymptoms.forEach(([name, count]) => {
        line(name, String(count) + " dia(s)");
      });
    }

    y += 10;
    section("Histórico menstrual");
    if (db.periods.length === 0) {
      doc.text("Nenhum ciclo registrado.", 40, y); y += 16;
    } else {
      db.periods.slice(0, 6).forEach((p) => {
        line(
          new Date(p.start + "T00:00").toLocaleDateString("pt-BR"),
          p.end ? "até " + new Date(p.end + "T00:00").toLocaleDateString("pt-BR") : "em andamento"
        );
      });
    }

    y += 10;
    section("Medicamentos em uso");
    if (db.medications.length === 0) {
      doc.text("Nenhuma medicação cadastrada.", 40, y); y += 16;
    } else {
      db.medications.forEach((m) => {
        line(m.name + " " + m.dose, m.frequency + " · " + m.times.join(", "));
      });
    }

    if (y > 720) { doc.addPage(); y = 60; }
    y += 10;
    section("Diário resumido (últimos 15 registros)");
    db.symptoms
      .slice()
      .sort((a, b) => (a.date < b.date ? 1 : -1))
      .slice(0, 15)
      .forEach((s) => {
        if (y > 780) { doc.addPage(); y = 60; }
        const tags = [
          s.bloating && "inchaço",
          s.nausea && "náusea",
          s.bleeding !== "none" && "sangramento",
          s.painSex && "dispareunia",
          s.painPoop && "disquezia",
          s.painPee && "disúria",
        ].filter(Boolean).join(", ");
        doc.text(
          new Date(s.date + "T00:00").toLocaleDateString("pt-BR") +
          "  ·  dor " + s.pain + "/10" + (tags ? "  ·  " + tags : ""),
          40, y
        );
        y += 14;
      });

    doc.setFontSize(9);
    doc.setTextColor(130, 120, 130);
    doc.text("Gerado por Girassol — cuidado diário com endometriose", 40, 820);

    doc.save("relatorio-girassol.pdf");
  };

  return (
    <AppShell>
      <header className="mb-6">
        <h1 className="font-display text-3xl font-semibold lg:text-4xl">Relatório médico</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Um resumo pronto para levar à sua próxima consulta.
        </p>
      </header>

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
                <p className="text-sm text-muted-foreground">Sem dados suficientes.</p>
              )}
              {stats.topSymptoms.map(([name, count]) => (
                <div key={name} className="flex items-center gap-3">
                  <span className="w-40 text-sm">{name}</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-warm">
                    <div
                      className="h-full bg-primary"
                      style={{ width: `${Math.min(100, (count / Math.max(1, stats.total)) * 100)}%` }}
                    />
                  </div>
                  <span className="w-10 text-right text-xs text-muted-foreground">{count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="soft-card flex flex-col gap-4 bg-gradient-to-br from-primary to-primary/80 p-6 text-primary-foreground h-fit">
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
    </AppShell>
  );
}

function Stat({ label, value, suffix }: { label: string; value: string; suffix?: string }) {
  return (
    <div className="rounded-2xl bg-warm p-4">
      <p className="text-[11px] uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-1 font-display text-2xl font-semibold">
        {value}
        {suffix && <span className="ml-1 text-xs text-muted-foreground">{suffix}</span>}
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
    "Inchaço": bloatDays,
    "Náusea": nauseaDays,
    "Sangramento": s.filter((x) => x.bleeding !== "none").length,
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
