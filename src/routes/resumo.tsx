import { createFileRoute, redirect } from "@tanstack/react-router";

// Esta tela foi incorporada ao Relatório.
export const Route = createFileRoute("/resumo")({
  beforeLoad: () => {
    throw redirect({ to: "/relatorio" });
  },
  component: () => null,
});
