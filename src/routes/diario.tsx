import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AppShell } from "@/components/AppShell";
import { useDB, useHydrated } from "@/lib/hooks";
import { updateDB, uid, today, type SymptomEntry, type PainLocation } from "@/lib/storage";
import { Check, Trash2 } from "lucide-react";
import { toast, Toaster } from "sonner";

export const Route = createFileRoute("/diario")({
  head: () => ({
    meta: [
      { title: "Diário de sintomas — Girassol" },
      { name: "description", content: "Registre seus sintomas de endometriose em menos de 30 segundos." },
    ],
  }),
  component: DiarioPage,
});

const emptyForm = {
  pain: 0,
  painLocation: "pelve" as PainLocation,
  bloating: false,
  bleeding: "none" as SymptomEntry["bleeding"],
  nausea: false,
  painSex: false,
  painPoop: false,
  painPee: false,
  mood: 3 as SymptomEntry["mood"],
  energy: 3 as SymptomEntry["energy"],
  notes: "",
};

function DiarioPage() {
  const hydrated = useHydrated();
  const db = useDB();
  const [form, setForm] = useState(emptyForm);

  const save = () => {
    const entry: SymptomEntry = {
      id: uid(),
      date: today(),
      createdAt: new Date().toISOString(),
      ...form,
    };
    updateDB((db) => ({ ...db, symptoms: [entry, ...db.symptoms] }));
    setForm(emptyForm);
    toast.success("Sintomas registrados", { description: "Obrigado por cuidar de você hoje." });
  };

  const remove = (id: string) => {
    updateDB((db) => ({ ...db, symptoms: db.symptoms.filter((s) => s.id !== id) }));
  };

  const list = [...db.symptoms].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));

  return (
    <AppShell>
      <Toaster position="top-center" />
      <header className="mb-6">
        <h1 className="font-display text-3xl font-semibold lg:text-4xl">Diário</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Registro rápido — menos de 30 segundos.
        </p>
      </header>

      <div className="soft-card p-5 lg:p-7">
        {/* Pain slider */}
        <div>
          <div className="flex items-baseline justify-between">
            <label className="text-sm font-medium">Intensidade da dor</label>
            <span className="font-display text-2xl font-semibold text-primary">
              {form.pain}<span className="text-sm text-muted-foreground">/10</span>
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={10}
            value={form.pain}
            onChange={(e) => setForm({ ...form, pain: Number(e.target.value) })}
            className="mt-2 w-full accent-primary"
          />
          <div className="mt-1 flex justify-between text-[10px] text-muted-foreground">
            <span>sem dor</span><span>máxima</span>
          </div>
        </div>

        <Field label="Local da dor" className="mt-5">
          <ChipGroup
            value={form.painLocation}
            onChange={(v) => setForm({ ...form, painLocation: v as PainLocation })}
            options={[
              { value: "abdome", label: "Abdome" },
              { value: "pelve", label: "Pelve" },
              { value: "lombar", label: "Lombar" },
              { value: "pernas", label: "Pernas" },
              { value: "outro", label: "Outro" },
            ]}
          />
        </Field>

        <Field label="Sangramento" className="mt-5">
          <ChipGroup
            value={form.bleeding}
            onChange={(v) => setForm({ ...form, bleeding: v as SymptomEntry["bleeding"] })}
            options={[
              { value: "none", label: "Nenhum" },
              { value: "spotting", label: "Escape" },
              { value: "light", label: "Leve" },
              { value: "heavy", label: "Intenso" },
            ]}
          />
        </Field>

        <Field label="Sintomas" className="mt-5">
          <div className="flex flex-wrap gap-2">
            <Toggle checked={form.bloating} onChange={(v) => setForm({ ...form, bloating: v })}>
              Inchaço abdominal
            </Toggle>
            <Toggle checked={form.nausea} onChange={(v) => setForm({ ...form, nausea: v })}>
              Náusea
            </Toggle>
            <Toggle checked={form.painSex} onChange={(v) => setForm({ ...form, painSex: v })}>
              Dor nas relações
            </Toggle>
            <Toggle checked={form.painPoop} onChange={(v) => setForm({ ...form, painPoop: v })}>
              Dor ao evacuar
            </Toggle>
            <Toggle checked={form.painPee} onChange={(v) => setForm({ ...form, painPee: v })}>
              Dor ao urinar
            </Toggle>
          </div>
        </Field>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Field label={`Humor: ${moodLabel(form.mood)}`}>
            <FaceScale
              value={form.mood}
              onChange={(v) => setForm({ ...form, mood: v as SymptomEntry["mood"] })}
              faces={["😢", "😟", "😐", "🙂", "😊"]}
            />
          </Field>
          <Field label={`Energia: ${energyLabel(form.energy)}`}>
            <FaceScale
              value={form.energy}
              onChange={(v) => setForm({ ...form, energy: v as SymptomEntry["energy"] })}
              faces={["🪫", "🔋", "🔋", "🔋", "⚡"]}
            />
          </Field>
        </div>

        <Field label="Observações (opcional)" className="mt-5">
          <textarea
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            rows={2}
            className="w-full rounded-xl border border-input bg-background p-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
            placeholder="Algo mais que queira anotar?"
          />
        </Field>

        <button
          onClick={save}
          className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-primary px-5 py-3.5 font-medium text-primary-foreground shadow-sm transition-transform hover:-translate-y-0.5"
        >
          <Check className="h-4 w-4" /> Salvar registro
        </button>
      </div>

      <section className="mt-10">
        <h2 className="mb-3 font-display text-xl font-semibold">Histórico</h2>
        <div className="soft-card divide-y divide-border">
          {hydrated && list.length === 0 && (
            <div className="p-6 text-sm text-muted-foreground">Sem registros ainda.</div>
          )}
          {list.map((s) => (
            <div key={s.id} className="flex items-start gap-4 p-4">
              <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-secondary font-display text-lg font-semibold text-secondary-foreground">
                {s.pain}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">
                  {new Date(s.date + "T00:00").toLocaleDateString("pt-BR", {
                    weekday: "long", day: "2-digit", month: "long",
                  })}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {[
                    s.bloating && "inchaço",
                    s.nausea && "náusea",
                    s.bleeding !== "none" && "sangramento",
                    s.painSex && "dor nas relações",
                    s.painPoop && "dor ao evacuar",
                    s.painPee && "dor ao urinar",
                  ].filter(Boolean).join(" · ") || "sem sintomas adicionais"}
                </p>
                {s.notes && <p className="mt-1 text-sm">{s.notes}</p>}
              </div>
              <button
                onClick={() => remove(s.id)}
                className="rounded-lg p-2 text-muted-foreground hover:bg-warm hover:text-destructive"
                aria-label="Remover"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </section>
    </AppShell>
  );
}

function Field({ label, children, className = "" }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      <label className="mb-2 block text-sm font-medium">{label}</label>
      {children}
    </div>
  );
}

function ChipGroup<T extends string>({
  value, onChange, options,
}: { value: T; onChange: (v: T) => void; options: { value: T; label: string }[] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={
            "rounded-full border px-3.5 py-1.5 text-sm transition-colors " +
            (value === o.value
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border bg-background hover:bg-warm")
          }
        >{o.label}</button>
      ))}
    </div>
  );
}

function Toggle({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={
        "rounded-full border px-3.5 py-1.5 text-sm transition-colors " +
        (checked
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border bg-background hover:bg-warm")
      }
    >{children}</button>
  );
}

function FaceScale({ value, onChange, faces }: { value: number; onChange: (v: number) => void; faces: string[] }) {
  return (
    <div className="flex justify-between gap-1">
      {faces.map((f, i) => {
        const v = i + 1;
        const active = value === v;
        return (
          <button
            key={i}
            type="button"
            onClick={() => onChange(v)}
            className={
              "flex-1 rounded-xl border py-2 text-xl transition-transform " +
              (active
                ? "border-primary bg-primary/10 scale-110"
                : "border-border bg-background hover:bg-warm")
            }
          >{f}</button>
        );
      })}
    </div>
  );
}

function moodLabel(v: number) {
  return ["muito baixo", "baixo", "neutro", "bom", "ótimo"][v - 1];
}
function energyLabel(v: number) {
  return ["exausta", "cansada", "neutra", "ativa", "cheia de energia"][v - 1];
}
