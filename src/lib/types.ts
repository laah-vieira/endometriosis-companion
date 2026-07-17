// Tipos do domínio compartilhados entre cliente e servidor.
// Espelham as tabelas Drizzle em src/db/schema.ts, mas com datas serializadas
// como string (formato usado ao trafegar via server functions / JSON).

export type PainLocation = "abdome" | "pelve" | "lombar" | "pernas" | "outro";

export interface SymptomEntry {
  id: string;
  date: string; // yyyy-mm-dd
  createdAt: string; // ISO
  pain: number; // 0-10
  painLocation?: PainLocation | null;
  bloating: boolean;
  bleeding: "none" | "spotting" | "light" | "heavy";
  nausea: boolean;
  painSex: boolean;
  painPoop: boolean;
  painPee: boolean;
  mood: 1 | 2 | 3 | 4 | 5;
  energy: 1 | 2 | 3 | 4 | 5;
  notes?: string | null;
}

export interface PeriodEntry {
  id: string;
  start: string; // yyyy-mm-dd
  end?: string | null;
}

export interface Medication {
  id: string;
  name: string;
  dose: string;
  frequency: string;
  times: string[];
  createdAt: string;
}

export interface MedLog {
  id: string;
  medId: string;
  date: string; // yyyy-mm-dd
  time: string; // HH:mm
}

export interface Appointment {
  id: string;
  title: string;
  doctor?: string | null;
  date: string; // yyyy-mm-dd
  time?: string | null;
  notes?: string | null;
}

export interface SleepEntry {
  id: string;
  date: string; // yyyy-mm-dd
  createdAt: string;
  hours: number;
  quality: 1 | 2 | 3 | 4 | 5;
  notes?: string | null;
}

export type MealType = "cafe" | "almoco" | "jantar" | "lanche";

export interface FoodEntry {
  id: string;
  date: string; // yyyy-mm-dd
  createdAt: string;
  meal: MealType;
  description: string;
  triggers: string[];
  notes?: string | null;
}

export type ExerciseIntensity = "leve" | "moderado" | "intenso";

export interface ExerciseEntry {
  id: string;
  date: string; // yyyy-mm-dd
  createdAt: string;
  type: string;
  minutes: number;
  intensity: ExerciseIntensity;
  notes?: string | null;
}

export interface Surgery {
  id: string;
  date: string; // yyyy-mm-dd
  name: string;
  hospital?: string | null;
  surgeon?: string | null;
  notes?: string | null;
}

export interface Exam {
  id: string;
  date: string; // yyyy-mm-dd
  createdAt: string;
  name: string;
  fileName: string;
  fileType: string;
  dataUrl: string;
  notes?: string | null;
}

export interface DBSnapshot {
  symptoms: SymptomEntry[];
  periods: PeriodEntry[];
  medications: Medication[];
  medLogs: MedLog[];
  appointments: Appointment[];
  sleep: SleepEntry[];
  food: FoodEntry[];
  exercise: ExerciseEntry[];
  surgeries: Surgery[];
  exams: Exam[];
}

// Utilitários puros usados no cliente (sem depender de storage).
export function uid() {
  return Math.random().toString(36).slice(2, 10);
}

export function today() {
  return new Date().toISOString().slice(0, 10);
}

export function daysBetween(a: string, b: string) {
  const da = new Date(a).getTime();
  const db = new Date(b).getTime();
  return Math.round((db - da) / 86400000);
}
