import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AppShell } from "@/components/AppShell";
import { useDB, useHydrated } from "@/lib/hooks";
import { updateDB, uid, type Medication } from "@/lib/storage";
import { Bell, Plus, Trash2, Clock, Pill } from "lucide-react";
import { toast, Toaster } from "sonner";

export const Route = createFileRoute("/medicacoes")({
  head: () => ({
    meta: [
      { title: "Medicações — Girassol" },
      { name: "description", content: "Cadastre medicações e receba lembretes de horários." },
    ],
  }),
  component: MedicacoesPage,
});

function MedicacoesPage() {
  const hydrated = useHydrated();
  const db = useDB();
  const [form, setForm] = useState({ name: "", dose: "", frequency: "1x ao dia", times: "08:00" });

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const med: Medication = {
      id: uid(),
      name: form.name.trim(),
      dose: form.dose.trim(),
      frequency: form.frequency,
      times: form.times.split(",").map((t) => t.trim()).filter(Boolean),
      createdAt: new Date().toISOString(),
    };
    updateDB((db) => ({ ...db, medications: [med, ...db.medications] }));
    setForm({ name: "", dose: "", frequency: "1x ao dia", times: "08:00" });
    toast.success("Medicação cadastrada", { description: "Lembretes ativados." });
  };

  const remove = (id: string) => {
    updateDB((db) => ({
      ...db,
      medications: db.medications.filter((m) => m.id !== id),
      medLogs: db.medLogs.filter((l) => l.medId !== id),
    }));
  };

  const markTaken = (medId: string, time: string) => {
    updateDB((db) => ({
      ...db,
      medLogs: [
        ...db.medLogs,
        { id: uid(), medId, date: new Date().toISOString().slice(0, 10), time },
      ],
    }));
    toast.success("Registrado");
  };

  return (
    <AppShell>
      <Toaster position="top-center" />
      <header className="mb-6">
        <h1 className="font-display text-3xl font-semibold lg:text-4xl">Medicações</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Cadastre seus remédios e nunca esqueça um horário.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[380px,1fr]">
        <form onSubmit={add} className="soft-card space-y-4 p-5 h-fit">
          <div className="flex items-center gap-2">
            <Plus className="h-4 w-4 text-primary" />
            <h2 className="font-display text-lg font-semibold">Nova medicação</h2>
          </div>
          <Input label="Nome" value={form.name} onChange={(v) => setForm({ ...form, name: v })} placeholder="Ex: Dienogeste" />
          <Input label="Dose" value={form.dose} onChange={(v) => setForm({ ...form, dose: v })} placeholder="Ex: 2mg" />
          <Input label="Frequência" value={form.frequency} onChange={(v) => setForm({ ...form, frequency: v })} placeholder="Ex: 1x ao dia" />
          <Input label="Horários (separados por vírgula)" value={form.times} onChange={(v) => setForm({ ...form, times: v })} placeholder="08:00, 20:00" />
          <button type="submit" className="w-full rounded-xl bg-primary py-2.5 text-sm font-medium text-primary-foreground">
            Cadastrar
          </button>
        </form>

        <div className="space-y-3">
          {hydrated && db.medications.length === 0 && (
            <div className="soft-card p-10 text-center text-sm text-muted-foreground">
              Nenhuma medicação cadastrada.
            </div>
          )}
          {db.medications.map((m) => (
            <div key={m.id} className="soft-card p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="grid h-11 w-11 place-items-center rounded-full bg-secondary text-secondary-foreground">
                    <Pill className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-display text-lg font-semibold">{m.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {m.dose} · {m.frequency}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => remove(m.id)}
                  className="rounded-lg p-2 text-muted-foreground hover:bg-warm hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {m.times.map((t) => (
                  <button
                    key={t}
                    onClick={() => markTaken(m.id, t)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1.5 text-xs hover:border-primary hover:bg-warm"
                  >
                    <Clock className="h-3 w-3" /> {t}
                  </button>
                ))}
              </div>

              <div className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
                <Bell className="h-3 w-3" /> Lembrete ativo
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}

function Input({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium">{label}</span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-input bg-background px-3 py-2.5 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
      />
    </label>
  );
}
