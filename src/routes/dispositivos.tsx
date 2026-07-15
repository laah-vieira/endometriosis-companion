import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AppShell } from "@/components/AppShell";
import { PageHeader } from "@/components/form-controls";
import {
  Watch,
  Heart,
  Moon,
  Footprints,
  Flame,
  Check,
  RefreshCw,
} from "lucide-react";
import { toast, Toaster } from "sonner";

export const Route = createFileRoute("/dispositivos")({
  head: () => ({
    meta: [
      { title: "Dispositivos — Girassol" },
      {
        name: "description",
        content: "Conecte seu relógio inteligente e traga dados de sono, batimentos e atividade.",
      },
    ],
  }),
  component: DispositivosPage,
});

interface Device {
  id: string;
  name: string;
  brand: string;
}

const devices: Device[] = [
  { id: "apple", name: "Apple Watch", brand: "Apple Health" },
  { id: "galaxy", name: "Galaxy Watch", brand: "Samsung Health" },
  { id: "fitbit", name: "Fitbit", brand: "Fitbit" },
  { id: "garmin", name: "Garmin", brand: "Garmin Connect" },
];

function DispositivosPage() {
  const [connected, setConnected] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);

  const connect = (id: string) => {
    setSyncing(true);
    setTimeout(() => {
      setConnected(id);
      setSyncing(false);
      toast.success("Dispositivo conectado", { description: "Dados sincronizados com sucesso." });
    }, 1200);
  };

  return (
    <AppShell>
      <Toaster position="top-center" />
      <PageHeader
        title="Dispositivos"
        subtitle="Conecte um relógio inteligente para enriquecer seus registros automaticamente."
      />

      {!connected ? (
        <>
          <div className="soft-card mb-6 flex items-start gap-3 border-primary/30 bg-primary/5 p-4">
            <Watch className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
            <p className="text-sm text-muted-foreground">
              Ao conectar, importamos <span className="font-medium text-foreground">sono, batimentos, passos e calorias</span>{" "}
              para cruzar com seus sintomas e revelar padrões.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {devices.map((d) => (
              <div key={d.id} className="soft-card flex items-center gap-4 p-5">
                <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-secondary text-secondary-foreground">
                  <Watch className="h-6 w-6" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold">{d.name}</p>
                  <p className="text-xs text-muted-foreground">{d.brand}</p>
                </div>
                <button
                  onClick={() => connect(d.id)}
                  disabled={syncing}
                  className="shrink-0 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-60"
                >
                  {syncing ? "..." : "Conectar"}
                </button>
              </div>
            ))}
          </div>
        </>
      ) : (
        <ConnectedView
          device={devices.find((d) => d.id === connected)!}
          onDisconnect={() => {
            setConnected(null);
            toast("Dispositivo desconectado");
          }}
          onSync={() => toast.success("Dados atualizados")}
        />
      )}
    </AppShell>
  );
}

function ConnectedView({
  device,
  onDisconnect,
  onSync,
}: {
  device: Device;
  onDisconnect: () => void;
  onSync: () => void;
}) {
  return (
    <div>
      <div className="soft-card mb-6 flex items-center gap-4 p-5">
        <div className="grid h-12 w-12 place-items-center rounded-2xl bg-primary text-primary-foreground">
          <Watch className="h-6 w-6" />
        </div>
        <div className="flex-1">
          <p className="flex items-center gap-1.5 text-sm font-semibold">
            {device.name}
            <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-[11px] text-primary">
              <Check className="h-3 w-3" /> Conectado
            </span>
          </p>
          <p className="text-xs text-muted-foreground">{device.brand} · última sincronização agora</p>
        </div>
        <button
          onClick={onSync}
          className="inline-flex items-center gap-1.5 rounded-xl border border-border px-3 py-2 text-sm hover:bg-warm"
        >
          <RefreshCw className="h-4 w-4" /> Sincronizar
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Metric icon={<Moon className="h-4 w-4" />} label="Sono" value="7h 20m" hint="média 7 dias" />
        <Metric icon={<Heart className="h-4 w-4" />} label="Batimento repouso" value="68 bpm" hint="estável" />
        <Metric icon={<Footprints className="h-4 w-4" />} label="Passos hoje" value="6.240" hint="meta 8.000" />
        <Metric icon={<Flame className="h-4 w-4" />} label="Calorias ativas" value="412 kcal" hint="hoje" />
      </div>

      <div className="soft-card mt-6 p-6">
        <h2 className="font-display text-lg font-semibold">Padrão detectado</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Nas noites em que você dormiu menos de 6 horas, a dor média registrada no dia seguinte foi{" "}
          <span className="font-medium text-foreground">1,8 ponto mais alta</span>. Priorizar o descanso
          pode ajudar a reduzir a intensidade das crises.
        </p>
      </div>

      <button
        onClick={onDisconnect}
        className="mt-6 rounded-2xl border border-border px-5 py-2.5 text-sm text-muted-foreground hover:bg-warm hover:text-destructive"
      >
        Desconectar dispositivo
      </button>
    </div>
  );
}

function Metric({
  icon,
  label,
  value,
  hint,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <div className="soft-card p-5">
      <div className="mb-3 flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
        <span className="grid h-7 w-7 place-items-center rounded-full bg-secondary text-secondary-foreground">
          {icon}
        </span>
        {label}
      </div>
      <p className="font-display text-2xl font-semibold">{value}</p>
      <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
    </div>
  );
}
