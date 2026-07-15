import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AppShell } from "@/components/AppShell";
import { PageHeader, TextArea } from "@/components/form-controls";
import { ShieldCheck, Heart, MessageCircle, Send, BadgeCheck, Clock } from "lucide-react";
import { toast, Toaster } from "sonner";

export const Route = createFileRoute("/comunidade")({
  head: () => ({
    meta: [
      { title: "Comunidade — Girassol" },
      {
        name: "description",
        content: "Uma comunidade moderada e acolhedora para quem vive com endometriose.",
      },
    ],
  }),
  component: ComunidadePage,
});

const topics = ["Todos", "Desabafos", "Dicas de alívio", "Alimentação", "Pós-cirúrgico", "Vitórias"];

interface Post {
  id: string;
  author: string;
  initials: string;
  topic: string;
  time: string;
  content: string;
  likes: number;
  comments: number;
  verified?: boolean;
  pending?: boolean;
}

const seedPosts: Post[] = [
  {
    id: "1",
    author: "Ana Beatriz",
    initials: "AB",
    topic: "Dicas de alívio",
    time: "há 2h",
    content:
      "Compartilhando o que tem me ajudado nas crises: bolsa térmica no abdome + chá de camomila + alongamento leve. Não resolve tudo, mas alivia. O que funciona pra vocês?",
    likes: 42,
    comments: 12,
  },
  {
    id: "2",
    author: "Equipe Girassol",
    initials: "EG",
    topic: "Alimentação",
    time: "há 5h",
    content:
      "Lembrete carinhoso: manter um diário alimentar ajuda a identificar gatilhos que pioram a inflamação. Aqui no app você pode registrar suas refeições na aba Registros.",
    likes: 88,
    comments: 6,
    verified: true,
  },
  {
    id: "3",
    author: "Carla M.",
    initials: "CM",
    topic: "Vitórias",
    time: "ontem",
    content:
      "Depois de 3 anos, finalmente consegui um diagnóstico e um plano de tratamento. Não desistam de procurar quem escute vocês. Vocês não estão sozinhas!",
    likes: 156,
    comments: 34,
  },
];

function ComunidadePage() {
  const [topic, setTopic] = useState("Todos");
  const [posts, setPosts] = useState<Post[]>(seedPosts);
  const [liked, setLiked] = useState<Record<string, boolean>>({});
  const [draft, setDraft] = useState("");

  const filtered = topic === "Todos" ? posts : posts.filter((p) => p.topic === topic);

  const toggleLike = (id: string) => {
    setLiked((prev) => ({ ...prev, [id]: !prev[id] }));
    setPosts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, likes: p.likes + (liked[id] ? -1 : 1) } : p)),
    );
  };

  const publish = () => {
    if (!draft.trim()) return;
    const post: Post = {
      id: Math.random().toString(36).slice(2),
      author: "Você",
      initials: "VC",
      topic: topic === "Todos" ? "Desabafos" : topic,
      time: "agora",
      content: draft.trim(),
      likes: 0,
      comments: 0,
      pending: true,
    };
    setPosts((prev) => [post, ...prev]);
    setDraft("");
    toast.success("Publicação enviada para moderação", {
      description: "Nossa equipe revisa cada post para manter o espaço seguro.",
    });
  };

  return (
    <AppShell>
      <Toaster position="top-center" />
      <PageHeader
        title="Comunidade"
        subtitle="Um espaço seguro e acolhedor para trocar experiências."
      />

      <div className="soft-card mb-6 flex items-start gap-3 border-primary/30 bg-primary/5 p-4">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
        <p className="text-sm text-muted-foreground">
          <span className="font-medium text-foreground">Comunidade moderada.</span> Todas as
          publicações passam por revisão. Não são permitidos conselhos médicos, autopromoção ou
          conteúdo ofensivo.
        </p>
      </div>

      <div className="mb-5 flex flex-wrap gap-2">
        {topics.map((t) => (
          <button
            key={t}
            onClick={() => setTopic(t)}
            className={
              "rounded-full border px-3.5 py-1.5 text-sm transition-colors " +
              (topic === t
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-background hover:bg-warm")
            }
          >
            {t}
          </button>
        ))}
      </div>

      <div className="soft-card mb-6 p-4">
        <TextArea
          rows={3}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Compartilhe algo com a comunidade..."
        />
        <div className="mt-3 flex items-center justify-between">
          <span className="text-xs text-muted-foreground">Publicando em: {topic === "Todos" ? "Desabafos" : topic}</span>
          <button
            onClick={publish}
            className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
          >
            <Send className="h-4 w-4" /> Publicar
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {filtered.map((p) => (
          <article key={p.id} className="soft-card p-5">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-full bg-secondary font-display text-sm font-semibold text-secondary-foreground">
                {p.initials}
              </div>
              <div className="flex-1">
                <p className="flex items-center gap-1.5 text-sm font-medium">
                  {p.author}
                  {p.verified && <BadgeCheck className="h-4 w-4 text-primary" />}
                </p>
                <p className="text-xs text-muted-foreground">
                  {p.topic} · {p.time}
                </p>
              </div>
              {p.pending && (
                <span className="inline-flex items-center gap-1 rounded-full bg-warm px-2.5 py-1 text-[11px] text-warm-foreground">
                  <Clock className="h-3 w-3" /> Em análise
                </span>
              )}
            </div>
            <p className="mt-3 text-sm leading-relaxed">{p.content}</p>
            <div className="mt-4 flex items-center gap-5 text-sm text-muted-foreground">
              <button
                onClick={() => toggleLike(p.id)}
                className={"inline-flex items-center gap-1.5 " + (liked[p.id] ? "text-primary" : "")}
              >
                <Heart className={"h-4 w-4 " + (liked[p.id] ? "fill-primary" : "")} /> {p.likes}
              </button>
              <span className="inline-flex items-center gap-1.5">
                <MessageCircle className="h-4 w-4" /> {p.comments}
              </span>
            </div>
          </article>
        ))}
      </div>
    </AppShell>
  );
}
