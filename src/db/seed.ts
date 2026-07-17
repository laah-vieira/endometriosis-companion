import { drizzle } from "drizzle-orm/pglite";
import * as schema from "./schema";

type DrizzleDB = ReturnType<typeof drizzle<typeof schema>>;

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

// Popula o banco de exemplo com dados de demonstração no primeiro boot,
// para que dashboard e relatórios não fiquem vazios.
export async function seedDatabase(db: DrizzleDB) {
  const existing = await db.select({ id: schema.symptoms.id }).from(schema.symptoms).limit(1);
  if (existing.length > 0) return;

  const now = new Date();
  const iso = (d: Date) => d.toISOString().slice(0, 10);
  const dayOffset = (n: number) => {
    const d = new Date(now);
    d.setDate(d.getDate() - n);
    return d;
  };

  const symptomSeed = [
    { days: 0, pain: 4, bloating: true, nausea: false, mood: 3, energy: 3, notes: "Dor no meio da tarde." },
    { days: 1, pain: 6, bloating: true, nausea: true, mood: 2, energy: 2, notes: undefined },
    { days: 2, pain: 7, bloating: true, nausea: true, mood: 2, energy: 1, notes: "Cólica forte à noite." },
    { days: 4, pain: 3, bloating: false, nausea: false, mood: 4, energy: 4, notes: undefined },
    { days: 6, pain: 5, bloating: true, nausea: false, mood: 3, energy: 3, notes: undefined },
    { days: 9, pain: 2, bloating: false, nausea: false, mood: 4, energy: 4, notes: undefined },
    { days: 12, pain: 8, bloating: true, nausea: true, mood: 1, energy: 1, notes: "Dor incapacitante." },
  ];

  await db.insert(schema.symptoms).values(
    symptomSeed.map((s) => ({
      id: uid(),
      date: iso(dayOffset(s.days)),
      createdAt: dayOffset(s.days),
      pain: s.pain,
      painLocation: "pelve",
      bloating: s.bloating,
      bleeding: s.days < 3 ? "light" : "none",
      nausea: s.nausea,
      painSex: false,
      painPoop: s.pain > 6,
      painPee: false,
      mood: s.mood,
      energy: s.energy,
      notes: s.notes,
    })),
  );

  await db.insert(schema.periods).values([
    { id: uid(), start: iso(dayOffset(2)), end: iso(dayOffset(0)) },
    { id: uid(), start: iso(dayOffset(30)), end: iso(dayOffset(26)) },
  ]);

  await db.insert(schema.medications).values([
    { id: uid(), name: "Dienogeste", dose: "2mg", frequency: "1x ao dia", times: ["09:00"] },
    { id: uid(), name: "Ibuprofeno", dose: "400mg", frequency: "Se necessário", times: ["08:00", "20:00"] },
  ]);

  const nextAppt = new Date(now);
  nextAppt.setDate(nextAppt.getDate() + 5);
  await db.insert(schema.appointments).values([
    {
      id: uid(),
      title: "Consulta ginecologista",
      doctor: "Dra. Marina Costa",
      date: iso(nextAppt),
      time: "14:30",
      notes: "Levar exames anteriores.",
    },
  ]);
}
