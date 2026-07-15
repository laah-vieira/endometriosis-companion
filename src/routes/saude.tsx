import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { Field, TextInput, TextArea, PageHeader } from "@/components/form-controls";
import { useDB, useHydrated } from "@/lib/hooks";
import {
  updateDB,
  uid,
  today,
  type Surgery,
  type Exam,
} from "@/lib/storage";
import {
  Check,
  Trash2,
  Scissors,
  FileImage,
  Upload,
  Download,
  Plus,
} from "lucide-react";
import { toast, Toaster } from "sonner";

export const Route = createFileRoute("/saude")({
  head: () => ({
    meta: [
      { title: "Saúde — Girassol" },
      {
        name: "description",
        content: "Histórico cirúrgico e exames guardados em um só lugar.",
      },
    ],
  }),
  component: SaudePage,
});

const MAX_FILE_MB = 3;

function SaudePage() {
  const hydrated = useHydrated();
  const db = useDB();

  return (
    <AppShell>
      <Toaster position="top-center" />
      <PageHeader
        title="Saúde"
        subtitle="Reúna seu histórico cirúrgico e exames para levar às consultas."
      />

      <div className="grid gap-8 lg:grid-cols-2">
        <SurgerySection hydrated={hydrated} surgeries={db.surgeries} />
        <ExamSection hydrated={hydrated} exams={db.exams} />
      </div>
    </AppShell>
  );
}

/* ---------------- Histórico cirúrgico ---------------- */

function SurgerySection({ hydrated, surgeries }: { hydrated: boolean; surgeries: Surgery[] }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    date: today(),
    hospital: "",
    surgeon: "",
    notes: "",
  });

  const save = () => {
    if (!form.name.trim()) {
      toast.error("Informe o nome da cirurgia");
      return;
    }
    const entry: Surgery = {
      id: uid(),
      name: form.name.trim(),
      date: form.date,
      hospital: form.hospital.trim() || undefined,
      surgeon: form.surgeon.trim() || undefined,
      notes: form.notes.trim() || undefined,
    };
    updateDB((db) => ({ ...db, surgeries: [entry, ...db.surgeries] }));
    setForm({ name: "", date: today(), hospital: "", surgeon: "", notes: "" });
    setOpen(false);
    toast.success("Cirurgia adicionada");
  };

  const remove = (id: string) =>
    updateDB((db) => ({ ...db, surgeries: db.surgeries.filter((s) => s.id !== id) }));

  const list = [...surgeries].sort((a, b) => (a.date < b.date ? 1 : -1));

  return (
    <section>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="flex items-center gap-2 font-display text-xl font-semibold">
          <Scissors className="h-5 w-5 text-primary" /> Histórico cirúrgico
        </h2>
        <button
          onClick={() => setOpen((o) => !o)}
          className="inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground"
        >
          <Plus className="h-4 w-4" /> Nova
        </button>
      </div>

      {open && (
        <div className="soft-card mb-4 p-5">
          <Field label="Procedimento">
            <TextInput
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Ex.: Laparoscopia para endometriose"
            />
          </Field>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <Field label="Data">
              <TextInput
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
            </Field>
            <Field label="Hospital">
              <TextInput
                value={form.hospital}
                onChange={(e) => setForm({ ...form, hospital: e.target.value })}
                placeholder="Opcional"
              />
            </Field>
          </div>
          <Field label="Cirurgião(ã)" className="mt-4">
            <TextInput
              value={form.surgeon}
              onChange={(e) => setForm({ ...form, surgeon: e.target.value })}
              placeholder="Opcional"
            />
          </Field>
          <Field label="Observações" className="mt-4">
            <TextArea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Achados, estágio, complicações..."
            />
          </Field>
          <button
            onClick={save}
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-primary px-5 py-3 font-medium text-primary-foreground"
          >
            <Check className="h-4 w-4" /> Salvar
          </button>
        </div>
      )}

      <div className="soft-card divide-y divide-border">
        {hydrated && list.length === 0 && (
          <div className="p-6 text-sm text-muted-foreground">
            Nenhuma cirurgia registrada.
          </div>
        )}
        {list.map((s) => (
          <div key={s.id} className="flex items-start gap-4 p-4">
            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-secondary text-secondary-foreground">
              <Scissors className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">{s.name}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {new Date(s.date + "T00:00").toLocaleDateString("pt-BR", {
                  day: "2-digit",
                  month: "long",
                  year: "numeric",
                })}
                {s.hospital ? " · " + s.hospital : ""}
                {s.surgeon ? " · " + s.surgeon : ""}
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
  );
}

/* ---------------- Upload de exames ---------------- */

function ExamSection({ hydrated, exams }: { hydrated: boolean; exams: Exam[] }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState("");
  const [date, setDate] = useState(today());
  const [pending, setPending] = useState<{ fileName: string; fileType: string; dataUrl: string } | null>(null);

  const onFile = (file: File) => {
    if (file.size > MAX_FILE_MB * 1024 * 1024) {
      toast.error(`Arquivo muito grande (máx. ${MAX_FILE_MB}MB neste protótipo)`);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setPending({ fileName: file.name, fileType: file.type, dataUrl: String(reader.result) });
      if (!name) setName(file.name.replace(/\.[^.]+$/, ""));
    };
    reader.readAsDataURL(file);
  };

  const save = () => {
    if (!pending) {
      toast.error("Selecione um arquivo");
      return;
    }
    if (!name.trim()) {
      toast.error("Dê um nome ao exame");
      return;
    }
    const entry: Exam = {
      id: uid(),
      date,
      createdAt: new Date().toISOString(),
      name: name.trim(),
      fileName: pending.fileName,
      fileType: pending.fileType,
      dataUrl: pending.dataUrl,
    };
    try {
      updateDB((db) => ({ ...db, exams: [entry, ...db.exams] }));
      setName("");
      setDate(today());
      setPending(null);
      if (fileRef.current) fileRef.current.value = "";
      toast.success("Exame salvo");
    } catch {
      toast.error("Armazenamento cheio. Remova exames antigos.");
    }
  };

  const remove = (id: string) =>
    updateDB((db) => ({ ...db, exams: db.exams.filter((e) => e.id !== id) }));

  const list = [...exams].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));

  return (
    <section>
      <h2 className="mb-3 flex items-center gap-2 font-display text-xl font-semibold">
        <FileImage className="h-5 w-5 text-primary" /> Exames
      </h2>

      <div className="soft-card mb-4 p-5">
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="flex w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-border bg-warm/40 px-4 py-8 text-center transition-colors hover:bg-warm"
        >
          <Upload className="h-6 w-6 text-primary" />
          <span className="text-sm font-medium">
            {pending ? pending.fileName : "Toque para anexar um exame"}
          </span>
          <span className="text-xs text-muted-foreground">
            Imagem ou PDF · máx. {MAX_FILE_MB}MB
          </span>
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*,application/pdf"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) onFile(f);
          }}
        />

        <div className="mt-4 grid grid-cols-2 gap-3">
          <Field label="Nome do exame">
            <TextInput
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex.: Ultrassom"
            />
          </Field>
          <Field label="Data">
            <TextInput type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </Field>
        </div>

        <button
          onClick={save}
          className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-primary px-5 py-3 font-medium text-primary-foreground"
        >
          <Check className="h-4 w-4" /> Salvar exame
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {hydrated && list.length === 0 && (
          <div className="soft-card p-6 text-sm text-muted-foreground sm:col-span-2">
            Nenhum exame anexado.
          </div>
        )}
        {list.map((ex) => (
          <div key={ex.id} className="soft-card overflow-hidden">
            <div className="grid h-32 place-items-center bg-warm">
              {ex.fileType.startsWith("image/") ? (
                <img
                  src={ex.dataUrl || "/placeholder.svg"}
                  alt={ex.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <FileImage className="h-10 w-10 text-muted-foreground" />
              )}
            </div>
            <div className="flex items-start justify-between gap-2 p-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{ex.name}</p>
                <p className="text-xs text-muted-foreground">
                  {new Date(ex.date + "T00:00").toLocaleDateString("pt-BR")}
                </p>
              </div>
              <div className="flex shrink-0 gap-1">
                <a
                  href={ex.dataUrl}
                  download={ex.fileName}
                  className="rounded-lg p-1.5 text-muted-foreground hover:bg-warm hover:text-primary"
                  aria-label="Baixar"
                >
                  <Download className="h-4 w-4" />
                </a>
                <button
                  onClick={() => remove(ex.id)}
                  className="rounded-lg p-1.5 text-muted-foreground hover:bg-warm hover:text-destructive"
                  aria-label="Remover"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
