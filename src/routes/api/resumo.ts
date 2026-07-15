import { createFileRoute } from "@tanstack/react-router";
import { generateText } from "ai";

export const Route = createFileRoute("/api/resumo")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { context } = (await request.json()) as { context: string };

        if (!context || typeof context !== "string") {
          return new Response(JSON.stringify({ error: "Dados insuficientes." }), {
            status: 400,
            headers: { "content-type": "application/json" },
          });
        }

        try {
          const { text } = await generateText({
            model: "openai/gpt-4.1-mini",
            system:
              "Você é uma assistente de saúde que ajuda pessoas com endometriose a se prepararem para consultas médicas. " +
              "Com base nos registros fornecidos, escreva um resumo claro, objetivo e empático em português do Brasil, " +
              "organizado para ser lido por um médico. Use tópicos curtos. Destaque: padrão e intensidade da dor, sintomas mais frequentes, " +
              "impacto no sono/energia/humor, possíveis gatilhos alimentares e perguntas que a paciente poderia fazer na consulta. " +
              "NÃO faça diagnósticos nem prescreva tratamentos. Termine com um lembrete de que é um resumo de autorregistro, não um documento clínico.",
            prompt: `Aqui estão os registros da paciente nas últimas semanas:\n\n${context}\n\nGere o resumo para a consulta.`,
          });

          return new Response(JSON.stringify({ summary: text }), {
            headers: { "content-type": "application/json" },
          });
        } catch (error) {
          console.error("[v0] Erro ao gerar resumo:", error);
          return new Response(
            JSON.stringify({ error: "Não foi possível gerar o resumo agora. Tente novamente." }),
            { status: 500, headers: { "content-type": "application/json" } },
          );
        }
      },
    },
  },
});
