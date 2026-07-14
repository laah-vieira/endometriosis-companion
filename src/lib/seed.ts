import { loadDB, saveDB, uid, type SymptomEntry } from "./storage";

// Seed some demo data on first visit so the dashboard/report don't look empty.
export function ensureSeed() {
  if (typeof window === "undefined") return;
  const db = loadDB();
  if (db.symptoms.length > 0 || db.medications.length > 0) return;

  const today = new Date();
  const iso = (d: Date) => d.toISOString().slice(0, 10);
  const dayOffset = (n: number) => {
    const d = new Date(today);
    d.setDate(d.getDate() - n);
    return d;
  };

  const symptoms: SymptomEntry[] = [
    { days: 0, pain: 4, bloating: true, nausea: false, mood: 3, energy: 3, notes: "Dor no meio da tarde." },
    { days: 1, pain: 6, bloating: true, nausea: true, mood: 2, energy: 2 },
    { days: 2, pain: 7, bloating: true, nausea: true, mood: 2, energy: 1, notes: "Cólica forte à noite." },
    { days: 4, pain: 3, bloating: false, nausea: false, mood: 4, energy: 4 },
    { days: 6, pain: 5, bloating: true, nausea: false, mood: 3, energy: 3 },
    { days: 9, pain: 2, bloating: false, nausea: false, mood: 4, energy: 4 },
    { days: 12, pain: 8, bloating: true, nausea: true, mood: 1, energy: 1, notes: "Dor incapacitante." },
  ].map((s) => ({
    id: uid(),
    date: iso(dayOffset(s.days)),
    createdAt: dayOffset(s.days).toISOString(),
    pain: s.pain,
    painLocation: "pelve" as const,
    bloating: s.bloating,
    bleeding: (s.days < 3 ? "light" : "none") as SymptomEntry["bleeding"],
    nausea: s.nausea,
    painSex: false,
    painPoop: s.pain > 6,
    painPee: false,
    mood: s.mood as SymptomEntry["mood"],
    energy: s.energy as SymptomEntry["energy"],
    notes: s.notes,
  }));

  db.symptoms = symptoms;

  db.periods = [
    { id: uid(), start: iso(dayOffset(2)), end: iso(dayOffset(0)) },
    { id: uid(), start: iso(dayOffset(30)), end: iso(dayOffset(26)) },
  ];

  db.medications = [
    {
      id: uid(),
      name: "Dienogeste",
      dose: "2mg",
      frequency: "1x ao dia",
      times: ["09:00"],
      createdAt: new Date().toISOString(),
    },
    {
      id: uid(),
      name: "Ibuprofeno",
      dose: "400mg",
      frequency: "Se necessário",
      times: ["08:00", "20:00"],
      createdAt: new Date().toISOString(),
    },
  ];

  const nextAppt = new Date(today);
  nextAppt.setDate(nextAppt.getDate() + 5);
  db.appointments = [
    {
      id: uid(),
      title: "Consulta ginecologista",
      doctor: "Dra. Marina Costa",
      date: iso(nextAppt),
      time: "14:30",
      notes: "Levar exames anteriores.",
    },
  ];

  saveDB(db);
}
