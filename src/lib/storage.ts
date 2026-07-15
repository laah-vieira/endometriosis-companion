// Client-side storage layer (localStorage) with typed models.
// Frontend prototype only — no backend.

export type PainLocation =
  | "abdome"
  | "pelve"
  | "lombar"
  | "pernas"
  | "outro";

export interface SymptomEntry {
  id: string;
  date: string; // ISO date (yyyy-mm-dd)
  createdAt: string; // full ISO
  pain: number; // 0-10
  painLocation?: PainLocation;
  bloating: boolean;
  bleeding: "none" | "spotting" | "light" | "heavy";
  nausea: boolean;
  painSex: boolean;
  painPoop: boolean;
  painPee: boolean;
  mood: 1 | 2 | 3 | 4 | 5;
  energy: 1 | 2 | 3 | 4 | 5;
  notes?: string;
}

export interface PeriodEntry {
  id: string;
  start: string; // yyyy-mm-dd
  end?: string;
}

export interface Medication {
  id: string;
  name: string;
  dose: string;
  frequency: string; // e.g. "1x ao dia"
  times: string[]; // ["08:00", "20:00"]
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
  doctor?: string;
  date: string; // yyyy-mm-dd
  time?: string;
  notes?: string;
}

export interface SleepEntry {
  id: string;
  date: string; // yyyy-mm-dd
  createdAt: string;
  hours: number; // horas dormidas
  quality: 1 | 2 | 3 | 4 | 5;
  notes?: string;
}

export type MealType = "cafe" | "almoco" | "jantar" | "lanche";

export interface FoodEntry {
  id: string;
  date: string; // yyyy-mm-dd
  createdAt: string;
  meal: MealType;
  description: string;
  triggers: string[]; // possíveis gatilhos: glúten, lactose, cafeína...
  notes?: string;
}

export type ExerciseIntensity = "leve" | "moderado" | "intenso";

export interface ExerciseEntry {
  id: string;
  date: string; // yyyy-mm-dd
  createdAt: string;
  type: string; // caminhada, yoga, pilates...
  minutes: number;
  intensity: ExerciseIntensity;
  notes?: string;
}

export interface Surgery {
  id: string;
  date: string; // yyyy-mm-dd
  name: string; // ex.: Laparoscopia
  hospital?: string;
  surgeon?: string;
  notes?: string;
}

export interface Exam {
  id: string;
  date: string; // yyyy-mm-dd
  createdAt: string;
  name: string; // ex.: Ultrassom transvaginal
  fileName: string;
  fileType: string; // mime
  dataUrl: string; // base64 data URL (protótipo)
  notes?: string;
}

interface DB {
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

const KEY = "endo:db:v1";

const empty: DB = {
  symptoms: [],
  periods: [],
  medications: [],
  medLogs: [],
  appointments: [],
  sleep: [],
  food: [],
  exercise: [],
  surgeries: [],
  exams: [],
};

function isBrowser() {
  return typeof window !== "undefined";
}

export function loadDB(): DB {
  if (!isBrowser()) return empty;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return empty;
    return { ...empty, ...JSON.parse(raw) };
  } catch {
    return empty;
  }
}

export function saveDB(db: DB) {
  if (!isBrowser()) return;
  localStorage.setItem(KEY, JSON.stringify(db));
  window.dispatchEvent(new Event("endo:db:changed"));
}

export function updateDB(fn: (db: DB) => DB) {
  const next = fn(loadDB());
  saveDB(next);
  return next;
}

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
