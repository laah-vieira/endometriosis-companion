import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AppShell } from "@/components/AppShell";
import { BookOpen, ChevronRight, X } from "lucide-react";

export const Route = createFileRoute("/biblioteca")({
  head: () => ({
    meta: [
      { title: "Biblioteca — Girassol" },
      { name: "description", content: "Conteúdo confiável sobre endometriose, alimentação, exercícios e emergência." },
    ],
  }),
  component: BibliotecaPage,
});

interface Article {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  body: string;
}

const articles: Article[] = [
  {
    slug: "o-que-e",
    title: "O que é endometriose",
    category: "Fundamentos",
    excerpt: "Uma doença crônica em que tecido semelhante ao endométrio cresce fora do útero.",
    body:
      "A endometriose ocorre quando tecido semelhante ao endométrio (o revestimento interno do útero) cresce fora dele, mais comumente nos ovários, trompas e peritônio. Esse tecido responde às variações hormonais do ciclo, causando inflamação, dor e, em muitos casos, aderências.\n\nOs sintomas mais frequentes incluem cólica intensa, dor pélvica crônica, dor durante a relação sexual, sangramento intenso e infertilidade. O diagnóstico costuma ser demorado — em média 7 a 10 anos — e envolve avaliação clínica, exames de imagem (ultrassom transvaginal com preparo, ressonância) e, em alguns casos, videolaparoscopia.\n\nO tratamento é individualizado: pode incluir manejo hormonal, controle da dor, fisioterapia pélvica, apoio psicológico e, em casos selecionados, cirurgia.",
  },
  {
    slug: "alimentacao",
    title: "Alimentação anti-inflamatória",
    category: "Autocuidado",
    excerpt: "Escolhas alimentares que ajudam a modular a inflamação e a dor.",
    body:
      "Não existe uma dieta única para endometriose, mas evidências apontam benefícios em padrões anti-inflamatórios: mais vegetais, frutas, leguminosas, azeite, peixes ricos em ômega-3 e fibras.\n\nProcure reduzir ultraprocessados, açúcar refinado, gorduras trans, excesso de carne vermelha e álcool. Algumas mulheres relatam melhora ao diminuir glúten e laticínios — vale observar seu corpo com apoio de nutricionista.\n\nHidratação, boa mastigação e regularidade das refeições também ajudam no incômodo abdominal e intestinal.",
  },
  {
    slug: "exercicios",
    title: "Exercícios que aliviam",
    category: "Autocuidado",
    excerpt: "Movimento regular reduz dor e melhora humor e sono.",
    body:
      "Atividade física moderada e regular libera endorfinas, reduz marcadores inflamatórios e melhora a dor crônica. Comece devagar: caminhada, yoga, pilates e alongamentos suaves para a pelve são ótimos pontos de partida.\n\nNos dias de dor intensa, prefira mobilidade leve, respiração diafragmática e posturas de alívio (criança, borboleta reclinado). Fisioterapia pélvica especializada faz enorme diferença — vale investigar.",
  },
  {
    slug: "aliviar-crises",
    title: "Como aliviar crises de dor",
    category: "Manejo",
    excerpt: "Estratégias caseiras que funcionam em conjunto com o tratamento médico.",
    body:
      "Durante uma crise: bolsa de água quente na região pélvica ou lombar, banho morno demorado, chás de camomila ou gengibre, técnicas de respiração 4-7-8 e posições confortáveis (fetal, joelhos ao peito).\n\nAnalgésicos e anti-inflamatórios devem ser usados conforme orientação médica — não pule doses esperando 'aguentar mais'. Mantenha um diário: identificar gatilhos (alimentação, estresse, sono) ajuda a antecipar as próximas crises.\n\nApoio emocional importa: conversar com alguém, meditar ou ouvir música calma reduz a percepção da dor.",
  },
  {
    slug: "emergencia",
    title: "Quando procurar emergência",
    category: "Segurança",
    excerpt: "Sinais que exigem avaliação médica imediata.",
    body:
      "Procure atendimento imediato se apresentar: dor abdominal súbita e incapacitante que não cede com analgésico; sangramento vaginal muito intenso (troca de absorvente a cada hora por várias horas); febre alta associada à dor pélvica; desmaio, palidez importante ou pressão muito baixa; vômitos persistentes que impedem hidratação; dor com abdome muito rígido; suspeita de gravidez ectópica.\n\nEndometriose pode se associar a quadros agudos (como torção ou rotura de cisto endometriótico). Na dúvida, vá ao pronto-socorro — sua segurança vem em primeiro lugar.",
  },
];

function BibliotecaPage() {
  const [open, setOpen] = useState<Article | null>(null);

  return (
    <AppShell>
      <header className="mb-6">
        <h1 className="font-display text-3xl font-semibold lg:text-4xl">Biblioteca</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Conteúdo confiável e acolhedor, revisado por especialistas.
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-2">
        {articles.map((a) => (
          <button
            key={a.slug}
            onClick={() => setOpen(a)}
            className="soft-card group flex items-start gap-4 p-5 text-left transition-transform hover:-translate-y-0.5"
          >
            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-secondary text-secondary-foreground">
              <BookOpen className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <p className="text-[11px] uppercase tracking-wide text-primary">{a.category}</p>
              <h3 className="mt-0.5 font-display text-lg font-semibold">{a.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{a.excerpt}</p>
            </div>
            <ChevronRight className="mt-1 h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1" />
          </button>
        ))}
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-plum/40 p-0 sm:items-center sm:p-6" onClick={() => setOpen(null)}>
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-card p-6 shadow-2xl sm:rounded-3xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-wide text-primary">{open.category}</p>
                <h2 className="mt-1 font-display text-2xl font-semibold">{open.title}</h2>
              </div>
              <button
                onClick={() => setOpen(null)}
                className="rounded-full p-2 hover:bg-warm"
                aria-label="Fechar"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="prose prose-sm max-w-none text-foreground/90">
              {open.body.split("\n\n").map((p, i) => (
                <p key={i} className="mb-3 leading-relaxed">{p}</p>
              ))}
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
