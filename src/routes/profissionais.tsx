import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AppShell } from "@/components/AppShell";
import { PageHeader } from "@/components/form-controls";
import {
  Stethoscope,
  Star,
  MessageCircle,
  Video,
  Send,
  MapPin,
  Check,
} from "lucide-react";
import { toast, Toaster } from "sonner";

export const Route = createFileRoute("/profissionais")({
  head: () => ({
    meta: [
      { title: "Profissionais — Girassol" },
      {
        name: "description",
        content: "Encontre especialistas em endometriose, converse e agende teleconsultas.",
      },
    ],
  }),
  component: ProfissionaisPage,
});

interface Pro {
  id: string;
  name: string;
  specialty: string;
  city: string;
  rating: number;
  reviews: number;
  price: string;
  tags: string[];
  online: boolean;
}

const pros: Pro[] = [
  {
    id: "1",
    name: "Dra. Marina Costa",
    specialty: "Ginecologia · Endometriose",
    city: "São Paulo, SP",
    rating: 4.9,
    reviews: 213,
    price: "R$ 350",
    tags: ["Teleconsulta", "Cirurgia"],
    online: true,
  },
  {
    id: "2",
    name: "Dr. Rafael Nunes",
    specialty: "Cirurgia minimamente invasiva",
    city: "Rio de Janeiro, RJ",
    rating: 4.8,
    reviews: 178,
    price: "R$ 420",
    tags: ["Teleconsulta", "Presencial"],
    online: false,
  },
  {
    id: "3",
    name: "Dra. Juliana Reis",
    specialty: "Nutrição para endometriose",
    city: "Belo Horizonte, MG",
    rating: 5.0,
    reviews: 96,
    price: "R$ 200",
    tags: ["Teleconsulta"],
    online: true,
  },
  {
    id: "4",
    name: "Dra. Helena Prado",
    specialty: "Fisioterapia pélvica",
    city: "Curitiba, PR",
    rating: 4.9,
    reviews: 141,
    price: "R$ 180",
    tags: ["Teleconsulta", "Presencial"],
    online: true,
  },
];

type Tab = "especialistas" | "chat" | "teleconsulta";

function ProfissionaisPage() {
  const [tab, setTab] = useState<Tab>("especialistas");
  const [chatWith, setChatWith] = useState<Pro | null>(null);

  return (
    <AppShell>
      <Toaster position="top-center" />
      <PageHeader
        title="Profissionais"
        subtitle="Especialistas parceiros verificados, chat e teleconsulta em um só lugar."
      />

      <div className="mb-6 flex flex-wrap gap-2">
        <TabBtn active={tab === "especialistas"} onClick={() => setTab("especialistas")} icon={<Stethoscope className="h-4 w-4" />}>
          Especialistas
        </TabBtn>
        <TabBtn active={tab === "chat"} onClick={() => setTab("chat")} icon={<MessageCircle className="h-4 w-4" />}>
          Conversas
        </TabBtn>
        <TabBtn active={tab === "teleconsulta"} onClick={() => setTab("teleconsulta")} icon={<Video className="h-4 w-4" />}>
          Teleconsulta
        </TabBtn>
      </div>

      {tab === "especialistas" && (
        <div className="grid gap-4 sm:grid-cols-2">
          {pros.map((p) => (
            <div key={p.id} className="soft-card p-5">
              <div className="flex items-start gap-3">
                <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-secondary font-display text-base font-semibold text-secondary-foreground">
                  {p.name.split(" ")[1]?.[0] ?? p.name[0]}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold">{p.name}</p>
                  <p className="text-xs text-muted-foreground">{p.specialty}</p>
                  <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                    <MapPin className="h-3 w-3" /> {p.city}
                  </p>
                </div>
                {p.online && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-[11px] text-primary">
                    <span className="h-1.5 w-1.5 rounded-full bg-primary" /> Online
                  </span>
                )}
              </div>
              <div className="mt-3 flex items-center gap-2 text-xs">
                <span className="inline-flex items-center gap-1 font-medium">
                  <Star className="h-3.5 w-3.5 fill-primary text-primary" /> {p.rating.toFixed(1)}
                </span>
                <span className="text-muted-foreground">({p.reviews} avaliações)</span>
                <span className="ml-auto font-display text-base font-semibold">{p.price}</span>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {p.tags.map((t) => (
                  <span key={t} className="rounded-full bg-warm px-2.5 py-0.5 text-[11px] text-warm-foreground">
                    {t}
                  </span>
                ))}
              </div>
              <div className="mt-4 flex gap-2">
                <button
                  onClick={() => {
                    setChatWith(p);
                    setTab("chat");
                  }}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-border py-2 text-sm hover:bg-warm"
                >
                  <MessageCircle className="h-4 w-4" /> Conversar
                </button>
                <button
                  onClick={() => toast.success(`Solicitação enviada para ${p.name}`)}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-primary py-2 text-sm font-medium text-primary-foreground"
                >
                  <Video className="h-4 w-4" /> Agendar
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "chat" && <ChatPanel pro={chatWith ?? pros[0]} />}

      {tab === "teleconsulta" && <TeleconsultaPanel />}
    </AppShell>
  );
}

function TabBtn({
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

interface Msg {
  from: "me" | "pro";
  text: string;
}

function ChatPanel({ pro }: { pro: Pro }) {
  const [messages, setMessages] = useState<Msg[]>([
    { from: "pro", text: `Olá! Sou ${pro.name}. Como posso te ajudar hoje?` },
  ]);
  const [text, setText] = useState("");

  const send = () => {
    if (!text.trim()) return;
    const mine = text.trim();
    setMessages((m) => [...m, { from: "me", text: mine }]);
    setText("");
    setTimeout(() => {
      setMessages((m) => [
        ...m,
        {
          from: "pro",
          text: "Obrigada por compartilhar. Recomendo registrar esses sintomas no seu diário e, se possível, agendarmos uma teleconsulta para avaliar com calma.",
        },
      ]);
    }, 900);
  };

  return (
    <div className="soft-card flex h-[520px] flex-col overflow-hidden">
      <div className="flex items-center gap-3 border-b border-border p-4">
        <div className="grid h-10 w-10 place-items-center rounded-full bg-secondary font-display text-sm font-semibold text-secondary-foreground">
          {pro.name.split(" ")[1]?.[0] ?? pro.name[0]}
        </div>
        <div>
          <p className="text-sm font-medium">{pro.name}</p>
          <p className="text-xs text-primary">Online agora</p>
        </div>
      </div>
      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {messages.map((m, i) => (
          <div key={i} className={"flex " + (m.from === "me" ? "justify-end" : "justify-start")}>
            <div
              className={
                "max-w-[80%] rounded-2xl px-4 py-2.5 text-sm " +
                (m.from === "me"
                  ? "bg-primary text-primary-foreground"
                  : "bg-warm text-warm-foreground")
              }
            >
              {m.text}
            </div>
          </div>
        ))}
      </div>
      <div className="flex items-center gap-2 border-t border-border p-3">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.nativeEvent.isComposing && e.keyCode !== 229) send();
          }}
          placeholder="Escreva uma mensagem..."
          className="flex-1 rounded-full border border-input bg-background px-4 py-2.5 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30"
        />
        <button
          onClick={send}
          className="grid h-10 w-10 place-items-center rounded-full bg-primary text-primary-foreground"
          aria-label="Enviar"
        >
          <Send className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

function TeleconsultaPanel() {
  const [selectedPro, setSelectedPro] = useState(pros[0].id);
  const [slot, setSlot] = useState<string | null>(null);
  const [booked, setBooked] = useState(false);

  const slots = ["Hoje 16:00", "Amanhã 09:30", "Amanhã 14:00", "Qui 11:00", "Sex 10:30", "Sex 17:00"];

  if (booked) {
    return (
      <div className="soft-card p-8 text-center">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-primary text-primary-foreground">
          <Check className="h-7 w-7" />
        </div>
        <p className="mt-4 font-display text-xl font-semibold">Teleconsulta agendada</p>
        <p className="mt-1 text-sm text-muted-foreground">
          {pros.find((p) => p.id === selectedPro)?.name} · {slot}
        </p>
        <p className="mt-4 text-sm text-muted-foreground">
          Você receberá um link de vídeo e um lembrete antes da consulta.
        </p>
        <button
          onClick={() => {
            setBooked(false);
            setSlot(null);
          }}
          className="mt-6 rounded-2xl border border-border px-5 py-2.5 text-sm hover:bg-warm"
        >
          Agendar outra
        </button>
      </div>
    );
  }

  return (
    <div className="soft-card p-6">
      <h2 className="flex items-center gap-2 font-display text-lg font-semibold">
        <Video className="h-5 w-5 text-primary" /> Agendar teleconsulta
      </h2>

      <p className="mb-2 mt-5 text-sm font-medium">Profissional</p>
      <div className="flex flex-wrap gap-2">
        {pros.map((p) => (
          <button
            key={p.id}
            onClick={() => setSelectedPro(p.id)}
            className={
              "rounded-full border px-3.5 py-1.5 text-sm transition-colors " +
              (selectedPro === p.id
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-background hover:bg-warm")
            }
          >
            {p.name}
          </button>
        ))}
      </div>

      <p className="mb-2 mt-6 text-sm font-medium">Horários disponíveis</p>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {slots.map((s) => (
          <button
            key={s}
            onClick={() => setSlot(s)}
            className={
              "rounded-xl border px-3 py-2.5 text-sm transition-colors " +
              (slot === s
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-background hover:bg-warm")
            }
          >
            {s}
          </button>
        ))}
      </div>

      <button
        onClick={() => slot && setBooked(true)}
        disabled={!slot}
        className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-primary px-5 py-3 font-medium text-primary-foreground disabled:opacity-50"
      >
        <Video className="h-4 w-4" /> Confirmar agendamento
      </button>
    </div>
  );
}
