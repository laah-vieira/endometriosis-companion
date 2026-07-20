import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AppShell } from "@/components/AppShell";
import {
  Field,
  ChipGroup,
  Toggle,
  TextInput,
  TextArea,
  PageHeader,
} from "@/components/form-controls";
import { useDB, useHydrated } from "@/lib/hooks";
import {
  updateDB,
  uid,
  today,
  type SymptomEntry,
  type PainLocation,
  type SleepEntry,
  type FoodEntry,
  type MealType,
  type ExerciseEntry,
  type ExerciseIntensity,
} from "@/lib/storage";
import {
  Check,
  Trash2,
  HeartPulse,
  Moon,
  Utensils,
  Dumbbell,
} from "lucide-react";
import { toast, Toaster } from "sonner";

export const Route = createFileRoute("/diario")({
  head: () => ({
    meta: [
      { title: "Diário — Girassol" },
      {
        name: "description",
        content:
          "Registre sintomas, sono, alimentação e exercícios para acompanhar sua saúde.",
      },
    ],
  }),
  component: DiarioPage,
});

type Tab = "sintomas" | "sono" | "alimentacao" | "exercicios";

function DiarioPage() {
  const [tab, setTab] = useState<Tab>("sintomas");

  return (
    <AppShell>
      <Toaster position="top-center" />
      <PageHeader
        title="Diário"
        subtitle="Registre sintomas, sono, alimentação e exercícios."
      />

      <div className="mb-6 flex flex-wrap gap-2">
        <TabButton
          active={tab === "sintomas"}
          onClick={() => setTab("sintomas")}
          icon={<HeartPulse className="h-4 w-4" />}
        >
          Sintomas
        </TabButton>
        <TabButton
          active={tab === "sono"}
          onClick={() => setTab("sono")}
          icon={<Moon className="h-4 w-4" />}
        >
          Sono
        </TabButton>
        <TabButton
          active={tab === "alimentacao"}
          onClick={() => setTab("alimentacao")}
          icon={<Utensils className="h-4 w-4" />}
        >
          Alimentação
        </TabButton>
        <TabButton
          active={tab === "exercicios"}
          onClick={() => setTab("exercicios")}
          icon={<Dumbbell className="h-4 w-4" />}
        >
          Exercícios
        </TabButton>
      </div>

      {tab === "sintomas" && <SintomasTab />}
      {tab === "sono" && <SleepTab />}
      {tab === "alimentacao" && <FoodTab />}
      {tab === "exercicios" && <ExerciseTab />}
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

/* ---------------- Sintomas ---------------- */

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

function SintomasTab() {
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
    toast.success("Sintomas registrados", {
      description: "Obrigado por cuidar de você hoje.",
    });
  };

  const remove = (id: string) => {
    updateDB((db) => ({ ...db, symptoms: db.symptoms.filter((s) => s.id !== id) }));
  };

  const list = [...db.symptoms].sort((a, b) =>
    a.createdAt < b.createdAt ? 1 : -1
  );

  return (
    <div>
      <div className="soft-card p-5 lg:p-7">
        {/* Pain slider */}
        <div>
          <div className="flex items-baseline justify-between">
            <label className="text-sm font-medium">Intensidade da dor</label>
            <span className="font-display text-2xl font-semibold text-primary">
              {form.pain}
              <span className="text-sm text-muted-foreground">/10</span>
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
            <span>sem dor</span>
            <span>máxima</span>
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
            onChange={(v) =>
              setForm({ ...form, bleeding: v as SymptomEntry["bleeding"] })
            }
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
            <Toggle
              checked={form.bloating}
              onChange={(v) => setForm({ ...form, bloating: v })}
            >
              Inchaço abdominal
            </Toggle>
            <Toggle
              checked={form.nausea}
              onChange={(v) => setForm({ ...form, nausea: v })}
            >
              Náusea
            </Toggle>
            <Toggle
              checked={form.painSex}
              onChange={(v) => setForm({ ...form, painSex: v })}
            >
              Dor nas relações
            </Toggle>
            <Toggle
              checked={form.painPoop}
              onChange={(v) => setForm({ ...form, painPoop: v })}
            >
              Dor ao evacuar
            </Toggle>
            <Toggle
              checked={form.painPee}
              onChange={(v) => setForm({ ...form, painPee: v })}
            >
              Dor ao urinar
            </Toggle>
          </div>
        </Field>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Field label={`Humor: ${moodLabel(form.mood)}`}>
            <FaceScale
              value={form.mood}
              onChange={(v) =>
                setForm({ ...form, mood: v as SymptomEntry["mood"] })
              }
              faces={["😢", "😟", "😐", "🙂", "😊"]}
            />
          </Field>
          <Field label={`Energia: ${energyLabel(form.energy)}`}>
            <FaceScale
              value={form.energy}
              onChange={(v) =>
                setForm({ ...form, energy: v as SymptomEntry["energy"] })
              }
              faces={["🪫", "🔋", "🔋", "🔋", "⚡"]}
            />
          </Field>
        </div>

        <Field label="Observações (opcional)" className="mt-5">
          <TextArea
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            rows={2}
            placeholder="Algo mais que queira anotar?"
          />
        </Field>

        <SaveButton onClick={save} />
      </div>

      <section className="mt-8">
        <h2 className="mb-3 font-display text-xl font-semibold">Histórico</h2>
        <div className="soft-card divide-y divide-border">
          {hydrated && list.length === 0 && (
            <div className="p-6 text-sm text-muted-foreground">
              Sem registros ainda.
            </div>
          )}
          {list.map((s) => (
            <div key={s.id} className="flex items-start gap-4 p-4">
              <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-secondary font-display text-lg font-semibold text-secondary-foreground">
                {s.pain}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">
                  {new Date(s.date + "T00:00").toLocaleDateString("pt-BR", {
                    weekday: "long",
                    day: "2-digit",
                    month: "long",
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
                  ]
                    .filter(Boolean)
                    .join(" · ") || "sem sintomas adicionais"}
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
    </div>
  );
}

/* ---------------- Sono ---------------- */

function SleepTab() {
  const hydrated = useHydrated();
  const db = useDB();
  const [hours, setHours] = useState(7);
  const [quality, setQuality] = useState<SleepEntry["quality"]>(3);
  const [notes, setNotes] = useState("");

  const save = () => {
    const entry: SleepEntry = {
      id: uid(),
      date: today(),
      createdAt: new Date().toISOString(),
      hours,
      quality,
      notes: notes.trim() || undefined,
    };
    updateDB((db) => ({ ...db, sleep: [entry, ...db.sleep] }));
    setNotes("");
    toast.success("Sono registrado");
  };

  const remove = (id: string) =>
    updateDB((db) => ({
      ...db,
      sleep: db.sleep.filter((s) => s.id !== id),
    }));

  const list = [...db.sleep].sort((a, b) =>
    a.createdAt < b.createdAt ? 1 : -1
  );

  return (
    <div>
      <div className="soft-card p-5 lg:p-7">
        <div>
          <div className="flex items-baseline justify-between">
            <label className="text-sm font-medium">Horas dormidas</label>
            <span className="font-display text-2xl font-semibold text-primary">
              {hours.toFixed(1)}
              <span className="text-sm text-muted-foreground">h</span>
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={12}
            step={0.5}
            value={hours}
            onChange={(e) => setHours(Number(e.target.value))}
            className="mt-2 w-full accent-primary"
          />
        </div>

        <Field label={`Qualidade do sono: ${qualityLabel(quality)}`} className="mt-5">
          <div className="flex justify-between gap-2">
            {["😴", "😪", "😐", "🙂", "🌟"].map((f, i) => {
              const v = (i + 1) as SleepEntry["quality"];
              const active = quality === v;
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => setQuality(v)}
                  className={
                    "flex-1 rounded-xl border py-1 text-lg transition-transform " +
                    (active
                      ? "scale-110 border-primary bg-primary/10"
                      : "border-border bg-background hover:bg-warm")
                  }
                >
                  {f}
                </button>
              );
            })}
          </div>
        </Field>

        <Field label="Observações (opcional)" className="mt-5">
          <TextArea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Acordou durante a noite? Dor atrapalhou o sono?"
          />
        </Field>

        <SaveButton onClick={save} />
      </div>

      <History
        empty="Sem registros de sono ainda."
        hydrated={hydrated}
        items={list.map((s) => ({
          id: s.id,
          badge: `${s.hours}h`,
          date: s.date,
          detail: `Qualidade: ${qualityLabel(s.quality)}`,
          notes: s.notes,
        }))}
        onRemove={remove}
      />
    </div>
  );
}

/* ---------------- Alimentação ---------------- */

const mealLabels: Record<MealType, string> = {
  cafe: "Café da manhã",
  almoco: "Almoço",
  jantar: "Jantar",
  lanche: "Lanche",
};

const triggerOptions = [
  "Glúten",
  "Lactose",
  "Cafeína",
  "Álcool",
  "Processados",
  "Açúcar",
  "Frituras",
];

function FoodTab() {
  const hydrated = useHydrated();
  const db = useDB();
  const [meal, setMeal] = useState<MealType>("almoco");
  const [description, setDescription] = useState("");
  const [triggers, setTriggers] = useState<string[]>([]);
  const [notes, setNotes] = useState("");

  const toggleTrigger = (t: string) =>
    setTriggers((prev) =>
      prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]
    );

  const save = () => {
    if (!description.trim()) {
      toast.error("Descreva o que você comeu");
      return;
    }
    const entry: FoodEntry = {
      id: uid(),
      date: today(),
      createdAt: new Date().toISOString(),
      meal,
      description: description.trim(),
      triggers,
      notes: notes.trim() || undefined,
    };
    updateDB((db) => ({ ...db, food: [entry, ...db.food] }));
    setDescription("");
    setTriggers([]);
    setNotes("");
    toast.success("Refeição registrada");
  };

  const remove = (id: string) =>
    updateDB((db) => ({
      ...db,
      food: db.food.filter((f) => f.id !== id),
    }));

  const list = [...db.food].sort((a, b) =>
    a.createdAt < b.createdAt ? 1 : -1
  );

  return (
    <div>
      <div className="soft-card p-5 lg:p-7">
        <Field label="Refeição">
          <ChipGroup
            value={meal}
            onChange={setMeal}
            options={(Object.keys(mealLabels) as MealType[]).map((m) => ({
              value: m,
              label: mealLabels[m],
            }))}
          />
        </Field>

        <Field label="O que você comeu?" className="mt-5">
          <TextInput
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Ex.: arroz, feijão, salada e frango grelhado"
          />
        </Field>

        <Field label="Possíveis gatilhos" className="mt-5">
          <div className="flex flex-wrap gap-2">
            {triggerOptions.map((t) => {
              const active = triggers.includes(t);
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => toggleTrigger(t)}
                  className={
                    "rounded-full border px-3.5 py-1.5 text-sm transition-colors " +
                    (active
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background hover:bg-warm")
                  }
                >
                  {t}
                </button>
              );
            })}
          </div>
        </Field>

        <Field label="Observações (opcional)" className="mt-5">
          <TextArea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Sentiu inchaço ou desconforto depois?"
          />
        </Field>

        <SaveButton onClick={save} />
      </div>

      <History
        empty="Sem registros de alimentação ainda."
        hydrated={hydrated}
        items={list.map((f) => ({
          id: f.id,
          badgeText: mealLabels[f.meal].split(" ")[0],
          date: f.date,
          detail: f.description,
          notes: [
            f.triggers.length ? "Gatilhos: " + f.triggers.join(", ") : "",
            f.notes ?? "",
          ]
            .filter(Boolean)
            .join(" · "),
        }))}
        onRemove={remove}
      />
    </div>
  );
}

/* ---------------- Exercícios ---------------- */

const exerciseTypes = [
  "Caminhada",
  "Yoga",
  "Pilates",
  "Alongamento",
  "Corrida",
  "Musculação",
  "Natação",
  "Outro",
];

function ExerciseTab() {
  const hydrated = useHydrated();
  const db = useDB();
  const [type, setType] = useState("Caminhada");
  const [minutes, setMinutes] = useState(30);
  const [intensity, setIntensity] = useState<ExerciseIntensity>("leve");
  const [notes, setNotes] = useState("");

  const save = () => {
    const entry: ExerciseEntry = {
      id: uid(),
      date: today(),
      createdAt: new Date().toISOString(),
      type,
      minutes,
      intensity,
      notes: notes.trim() || undefined,
    };
    updateDB((db) => ({ ...db, exercise: [entry, ...db.exercise] }));
    setNotes("");
    toast.success("Exercício registrado");
  };

  const remove = (id: string) =>
    updateDB((db) => ({
      ...db,
      exercise: db.exercise.filter((e) => e.id !== id),
    }));

  const list = [...db.exercise].sort((a, b) =>
    a.createdAt < b.createdAt ? 1 : -1
  );

  return (
    <div>
      <div className="soft-card p-5 lg:p-7">
        <Field label="Tipo de atividade">
          <div className="flex flex-wrap gap-2">
            {exerciseTypes.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setType(t)}
                className={
                  "rounded-full border px-3.5 py-1.5 text-sm transition-colors " +
                  (type === t
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background hover:bg-warm")
                }
              >
                {t}
              </button>
            ))}
          </div>
        </Field>

        <div>
          <div className="mt-5 flex items-baseline justify-between">
            <label className="text-sm font-medium">Duração</label>
            <span className="font-display text-2xl font-semibold text-primary">
              {minutes}
              <span className="text-sm text-muted-foreground">min</span>
            </span>
          </div>
          <input
            type="range"
            min={5}
            max={120}
            step={5}
            value={minutes}
            onChange={(e) => setMinutes(Number(e.target.value))}
            className="mt-2 w-full accent-primary"
          />
        </div>

        <Field label="Intensidade" className="mt-5">
          <ChipGroup
            value={intensity}
            onChange={setIntensity}
            options={[
              { value: "leve", label: "Leve" },
              { value: "moderado", label: "Moderado" },
              { value: "intenso", label: "Intenso" },
            ]}
          />
        </Field>

        <Field label="Observações (opcional)" className="mt-5">
          <TextArea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Como se sentiu? A dor melhorou ou piorou?"
          />
        </Field>

        <SaveButton onClick={save} />
      </div>

      <History
        empty="Sem registros de exercício ainda."
        hydrated={hydrated}
        items={list.map((e) => ({
          id: e.id,
          badgeText: `${e.minutes}′`,
          date: e.date,
          detail: `${e.type} · ${e.intensity}`,
          notes: e.notes,
        }))}
        onRemove={remove}
      />
    </div>
  );
}

/* ---------------- Shared components ---------------- */

function SaveButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-primary px-5 py-3.5 font-medium text-primary-foreground shadow-sm transition-transform hover:-translate-y-0.5"
    >
      <Check className="h-4 w-4" /> Salvar registro
    </button>
  );
}

interface HistoryItem {
  id: string;
  badge?: string;
  badgeText?: string;
  date: string;
  detail: string;
  notes?: string;
}

function History({
  items,
  empty,
  hydrated,
  onRemove,
}: {
  items: HistoryItem[];
  empty: string;
  hydrated: boolean;
  onRemove: (id: string) => void;
}) {
  return (
    <section className="mt-8">
      <h2 className="mb-3 font-display text-xl font-semibold">Histórico</h2>
      <div className="soft-card divide-y divide-border">
        {hydrated && items.length === 0 && (
          <div className="p-6 text-sm text-muted-foreground">{empty}</div>
        )}
        {items.map((it) => (
          <div key={it.id} className="flex items-start gap-4 p-4">
            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-secondary px-1 text-center font-display text-sm font-semibold text-secondary-foreground">
              {it.badge ?? it.badgeText}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">
                {new Date(it.date + "T00:00").toLocaleDateString("pt-BR", {
                  weekday: "long",
                  day: "2-digit",
                  month: "long",
                })}
              </p>
              <p className="mt-0.5 text-sm">{it.detail}</p>
              {it.notes && (
                <p className="mt-1 text-xs text-muted-foreground">{it.notes}</p>
              )}
            </div>
            <button
              onClick={() => onRemove(it.id)}
              className="rounded-lg p-2 text-muted-foreground hover:bg-warm hover:text-destructive"
              aria-label="Remover"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}

function FaceScale({
  value,
  onChange,
  faces,
}: {
  value: number;
  onChange: (v: number) => void;
  faces: string[];
}) {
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
          >
            {f}
          </button>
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
function qualityLabel(v: number) {
  return ["péssima", "ruim", "regular", "boa", "excelente"][v - 1];
}
