import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AppShell } from "@/components/AppShell";
import { PageHeader, Field, TextInput } from "@/components/form-controls";
import { useDB, useHydrated } from "@/lib/hooks";
import { today } from "@/lib/storage";
import {
  HeartHandshake,
  Copy,
  Check,
  UserPlus,
  Trash2,
  Eye,
  Activity,
  Moon,
  CalendarDays,
} from "lucide-react";
import { toast, Toaster } from "sonner";

export const Route = createFileRoute("/acompanhantes")({
  head: () => ({
    meta: [
      { title: "Acompanhantes — Girassol" },
      {
        name: "description",
        content: "Convide quem você ama para acompanhar sua evolução com carinho.",
      },
    ],
  }),
  component: AcompanhantesPage,
});

interface Companion {
  id: string;
  name: string;
  relation: string;
  since: string;
  scope: "resumo" | "completo";
}

const inviteCode = "GIRASSOL-" + Math.random().toString(36).slice(2, 7).toUpperCase();

function AcompanhantesPage() {
  const hydrated = useHydrated();
  const db = useDB();
  const [copied, setCopied] = useState(false);
  const [companions, setCompanions] = useState<Companion[]>([
    { id: "1", name: "Marina (mãe)", relation: "Mãe", since: today(), scope: "resumo" },
  ]);
  const [name, setName] = useState("");
  const [relation, setRelation] = useState("");

  const copy = async () => {
    await navigator.clipboard.writeText(inviteCode);
    setCopied(true);
    toast.success("Código copiado");
    setTimeout(() => setCopied(false), 2000);
  };

  const invite = () => {
    if (!name.trim()) {
      toast.error("Informe o nome");
      return;
    }
    setCompanions((prev) => [
      {
        id: Math.random().toString(36).slice(2),
        name: name.trim(),
        relation: relation.trim() || "Acompanhante",
        since: today(),
        scope: "resumo",
      },
      ...prev,
    ]);
    setName("");
    setRelation("");
    toast.success("Convite enviado");
  };

  const remove = (id: string) => setCompanions((prev) => prev.filter((c) => c.id !== id));

  const toggleScope = (id: string) =>
    setCompanions((prev) =>
      prev.map((c) => (c.id === id ? { ...c, scope: c.scope === "resumo" ? "completo" : "resumo" } : c)),
    );

  const painToday = db.symptoms.find((s) => s.date === today())?.pain ?? null;
  const lastSleep = [...db.sleep].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))[0];
  const nextAppt = [...db.appointments].filter((a) => a.date >= today()).sort((a, b) => (a.date < b.date ? -1 : 1))[0];

  return (
    <AppShell>
      <Toaster position="top-center" />
      <PageHeader
        title="Acompanhantes"
        subtitle="Compartilhe sua evolução com parceiros, familiares ou cuidadores de confiança."
      />

      <div className="grid gap-8 lg:grid-cols-2">
        <div>
          <div className="soft-card mb-6 p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-semibold">
              <HeartHandshake className="h-5 w-5 text-primary" /> Convidar por código
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Peça para a pessoa inserir este código no app dela para acompanhar você.
            </p>
            <div className="mt-4 flex items-center gap-2">
              <code className="flex-1 rounded-xl border border-border bg-warm px-4 py-3 text-center font-mono text-sm tracking-wider">
                {inviteCode}
              </code>
              <button
                onClick={copy}
                className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-3 text-sm font-medium text-primary-foreground"
              >
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="soft-card p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-semibold">
              <UserPlus className="h-5 w-5 text-primary" /> Adicionar acompanhante
            </h2>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <Field label="Nome">
                <TextInput value={name} onChange={(e) => setName(e.target.value)} placeholder="Nome" />
              </Field>
              <Field label="Relação">
                <TextInput
                  value={relation}
                  onChange={(e) => setRelation(e.target.value)}
                  placeholder="Ex.: parceiro(a)"
                />
              </Field>
            </div>
            <button
              onClick={invite}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-primary px-5 py-3 font-medium text-primary-foreground"
            >
              <UserPlus className="h-4 w-4" /> Enviar convite
            </button>
          </div>

          <div className="mt-6 space-y-3">
            {companions.map((c) => (
              <div key={c.id} className="soft-card flex items-center gap-3 p-4">
                <div className="grid h-10 w-10 place-items-center rounded-full bg-secondary font-display text-sm font-semibold text-secondary-foreground">
                  {c.name.slice(0, 1).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{c.name}</p>
                  <p className="text-xs text-muted-foreground">{c.relation}</p>
                </div>
                <button
                  onClick={() => toggleScope(c.id)}
                  className="rounded-full border border-border px-2.5 py-1 text-[11px] hover:bg-warm"
                >
                  {c.scope === "resumo" ? "Vê: resumo" : "Vê: completo"}
                </button>
                <button
                  onClick={() => remove(c.id)}
                  className="rounded-lg p-2 text-muted-foreground hover:bg-warm hover:text-destructive"
                  aria-label="Remover"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div>
          <div className="soft-card p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-semibold">
              <Eye className="h-5 w-5 text-primary" /> O que o acompanhante vê
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Prévia da visão de resumo — apenas leitura, sem editar seus dados.
            </p>

            <div className="mt-5 space-y-3">
              <PreviewRow
                icon={<Activity className="h-4 w-4" />}
                label="Dor de hoje"
                value={hydrated && painToday !== null ? `${painToday}/10` : "Sem registro"}
              />
              <PreviewRow
                icon={<Moon className="h-4 w-4" />}
                label="Último sono"
                value={hydrated && lastSleep ? `${lastSleep.hours}h` : "Sem registro"}
              />
              <PreviewRow
                icon={<CalendarDays className="h-4 w-4" />}
                label="Próxima consulta"
                value={
                  hydrated && nextAppt
                    ? new Date(nextAppt.date + "T00:00").toLocaleDateString("pt-BR", {
                        day: "2-digit",
                        month: "short",
                      })
                    : "Nenhuma"
                }
              />
            </div>

            <p className="mt-6 rounded-xl bg-warm p-3 text-xs text-warm-foreground">
              Você controla o que cada pessoa vê e pode remover o acesso quando quiser.
            </p>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

function PreviewRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-border p-4">
      <span className="grid h-9 w-9 place-items-center rounded-full bg-secondary text-secondary-foreground">
        {icon}
      </span>
      <span className="flex-1 text-sm text-muted-foreground">{label}</span>
      <span className="font-display text-lg font-semibold">{value}</span>
    </div>
  );
}
