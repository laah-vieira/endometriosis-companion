import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AppShell } from "@/components/AppShell";
import {
  Field,
  ChipGroup,
  TextInput,
  TextArea,
  PageHeader,
} from "@/components/form-controls";
import { useDB, useHydrated } from "@/lib/hooks";
import {
  updateDB,
  uid,
  today,
  type SleepEntry,
  type FoodEntry,
  type MealType,
  type ExerciseEntry,
  type ExerciseIntensity,
} from "@/lib/storage";
import { Check, Moon, Utensils, Dumbbell, Trash2 } from "lucide-react";
import { toast, Toaster } from "sonner";

export const Route = createFileRoute("/registros")({
  head: () => ({
    meta: [
      { title: "Registros — Girassol" },
      {
        name: "description",
        content: "Acompanhe sono, alimentação e exercícios no cuidado da endometriose.",
      },
    ],
  }),
  component: RegistrosPage,
});

type Tab = "sono" | "alimentacao" | "exercicios";

function RegistrosPage() {
  const [tab, setTab] = useState<Tab>("sono");

  return (
    <AppShell>
      <Toaster position="top-center" />
      <PageHeader
        title="Registros"
        subtitle="Sono, alimentação e exercícios influenciam nos sintomas. Acompanhe aqui."
      />

      <div className="mb-6 flex flex-wrap gap-2">
        <TabButton active={tab === "sono"} onClick={() => setTab("sono")} icon={<Moon className="h-4 w-4" />}>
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
    updateDB((db) => ({ ...db, sleep: db.sleep.filter((s) => s.id !== id) }));

  const list = [...db.sleep].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));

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
          <div className="flex justify-between gap-1">
            {["😴", "😪", "😐", "🙂", "🌟"].map((f, i) => {
              const v = (i + 1) as SleepEntry["quality"];
              const active = quality === v;
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => setQuality(v)}
                  className={
                    "flex-1 rounded-xl border py-2 text-xl transition-transform " +
                    (active ? "scale-110 border-primary bg-primary/10" : "border-border bg-background hover:bg-warm")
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

const triggerOptions = ["Glúten", "Lactose", "Cafeína", "Álcool", "Processados", "Açúcar", "Frituras"];

function FoodTab() {
  const hydrated = useHydrated();
  const db = useDB();
  const [meal, setMeal] = useState<MealType>("almoco");
  const [description, setDescription] = useState("");
  const [triggers, setTriggers] = useState<string[]>([]);
  const [notes, setNotes] = useState("");

  const toggleTrigger = (t: string) =>
    setTriggers((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));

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
    updateDB((db) => ({ ...db, food: db.food.filter((f) => f.id !== id) }));

  const list = [...db.food].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));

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
          notes: [f.triggers.length ? "Gatilhos: " + f.triggers.join(", ") : "", f.notes ?? ""]
            .filter(Boolean)
            .join(" · "),
        }))}
        onRemove={remove}
      />
    </div>
  );
}

/* ---------------- Exercícios ---------------- */

const exerciseTypes = ["Caminhada", "Yoga", "Pilates", "Alongamento", "Corrida", "Musculação", "Natação", "Outro"];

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
    updateDB((db) => ({ ...db, exercise: db.exercise.filter((e) => e.id !== id) }));

  const list = [...db.exercise].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));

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

/* ---------------- Shared bits ---------------- */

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
              {it.notes && <p className="mt-1 text-xs text-muted-foreground">{it.notes}</p>}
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

function qualityLabel(v: number) {
  return ["péssima", "ruim", "regular", "boa", "excelente"][v - 1];
}
