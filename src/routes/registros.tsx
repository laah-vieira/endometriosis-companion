import { createFileRoute, redirect } from "@tanstack/react-router";

// This route has been merged into /diario.
export const Route = createFileRoute("/registros")({
  beforeLoad: () => {
    throw redirect({ to: "/diario" });
  },
  component: () => null,
});
