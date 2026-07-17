import { createServerFn } from "@tanstack/react-start";
import { desc, eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import * as schema from "@/db/schema";
import type {
  DBSnapshot,
  SymptomEntry,
  Medication,
  SleepEntry,
  FoodEntry,
  ExerciseEntry,
  Surgery,
  Exam,
} from "@/lib/types";

// Server functions: toda leitura/escrita passa pelo Drizzle ORM no DB de exemplo.
// São consumidas no cliente via TanStack Query (com prefetch no SSR).

function serialize<T extends { createdAt?: Date | string }>(row: T) {
  const createdAt = row.createdAt instanceof Date ? row.createdAt.toISOString() : row.createdAt;
  return { ...row, createdAt } as T & { createdAt: string };
}

// ---------------- Leitura: snapshot completo ----------------

export const getSnapshot = createServerFn({ method: "GET" }).handler(
  async (): Promise<DBSnapshot> => {
    const db = await getDb();
    const [
      symptoms,
      periods,
      medications,
      medLogs,
      appointments,
      sleep,
      food,
      exercise,
      surgeries,
      exams,
    ] = await Promise.all([
      db.select().from(schema.symptoms).orderBy(desc(schema.symptoms.createdAt)),
      db.select().from(schema.periods),
      db.select().from(schema.medications).orderBy(desc(schema.medications.createdAt)),
      db.select().from(schema.medLogs),
      db.select().from(schema.appointments),
      db.select().from(schema.sleep).orderBy(desc(schema.sleep.createdAt)),
      db.select().from(schema.food).orderBy(desc(schema.food.createdAt)),
      db.select().from(schema.exercise).orderBy(desc(schema.exercise.createdAt)),
      db.select().from(schema.surgeries),
      db.select().from(schema.exams).orderBy(desc(schema.exams.createdAt)),
    ]);

    return {
      symptoms: symptoms.map(serialize) as unknown as SymptomEntry[],
      periods,
      medications: medications.map(serialize) as unknown as Medication[],
      medLogs,
      appointments,
      sleep: sleep.map(serialize) as unknown as SleepEntry[],
      food: food.map(serialize) as unknown as FoodEntry[],
      exercise: exercise.map(serialize) as unknown as ExerciseEntry[],
      surgeries,
      exams: exams.map(serialize) as unknown as Exam[],
    };
  },
);

// ---------------- Sintomas ----------------

export const addSymptom = createServerFn({ method: "POST" })
  .validator((d: Omit<SymptomEntry, "createdAt">) => d)
  .handler(async ({ data }) => {
    const db = await getDb();
    await db.insert(schema.symptoms).values({ ...data, createdAt: new Date() });
    return { ok: true };
  });

export const deleteSymptom = createServerFn({ method: "POST" })
  .validator((d: { id: string }) => d)
  .handler(async ({ data }) => {
    const db = await getDb();
    await db.delete(schema.symptoms).where(eq(schema.symptoms.id, data.id));
    return { ok: true };
  });

// ---------------- Medicações ----------------

export const addMedication = createServerFn({ method: "POST" })
  .validator((d: Omit<Medication, "createdAt">) => d)
  .handler(async ({ data }) => {
    const db = await getDb();
    await db.insert(schema.medications).values({ ...data, createdAt: new Date() });
    return { ok: true };
  });

export const deleteMedication = createServerFn({ method: "POST" })
  .validator((d: { id: string }) => d)
  .handler(async ({ data }) => {
    const db = await getDb();
    await db.delete(schema.medications).where(eq(schema.medications.id, data.id));
    await db.delete(schema.medLogs).where(eq(schema.medLogs.medId, data.id));
    return { ok: true };
  });

export const logMedication = createServerFn({ method: "POST" })
  .validator((d: { id: string; medId: string; date: string; time: string }) => d)
  .handler(async ({ data }) => {
    const db = await getDb();
    await db.insert(schema.medLogs).values(data);
    return { ok: true };
  });

// ---------------- Ciclo menstrual ----------------

export const startPeriod = createServerFn({ method: "POST" })
  .validator((d: { id: string; start: string }) => d)
  .handler(async ({ data }) => {
    const db = await getDb();
    await db.insert(schema.periods).values(data);
    return { ok: true };
  });

// ---------------- Sono ----------------

export const addSleep = createServerFn({ method: "POST" })
  .validator((d: Omit<SleepEntry, "createdAt">) => d)
  .handler(async ({ data }) => {
    const db = await getDb();
    await db.insert(schema.sleep).values({ ...data, createdAt: new Date() });
    return { ok: true };
  });

export const deleteSleep = createServerFn({ method: "POST" })
  .validator((d: { id: string }) => d)
  .handler(async ({ data }) => {
    const db = await getDb();
    await db.delete(schema.sleep).where(eq(schema.sleep.id, data.id));
    return { ok: true };
  });

// ---------------- Alimentação ----------------

export const addFood = createServerFn({ method: "POST" })
  .validator((d: Omit<FoodEntry, "createdAt">) => d)
  .handler(async ({ data }) => {
    const db = await getDb();
    await db.insert(schema.food).values({ ...data, createdAt: new Date() });
    return { ok: true };
  });

export const deleteFood = createServerFn({ method: "POST" })
  .validator((d: { id: string }) => d)
  .handler(async ({ data }) => {
    const db = await getDb();
    await db.delete(schema.food).where(eq(schema.food.id, data.id));
    return { ok: true };
  });

// ---------------- Exercícios ----------------

export const addExercise = createServerFn({ method: "POST" })
  .validator((d: Omit<ExerciseEntry, "createdAt">) => d)
  .handler(async ({ data }) => {
    const db = await getDb();
    await db.insert(schema.exercise).values({ ...data, createdAt: new Date() });
    return { ok: true };
  });

export const deleteExercise = createServerFn({ method: "POST" })
  .validator((d: { id: string }) => d)
  .handler(async ({ data }) => {
    const db = await getDb();
    await db.delete(schema.exercise).where(eq(schema.exercise.id, data.id));
    return { ok: true };
  });

// ---------------- Cirurgias ----------------

export const addSurgery = createServerFn({ method: "POST" })
  .validator((d: Surgery) => d)
  .handler(async ({ data }) => {
    const db = await getDb();
    await db.insert(schema.surgeries).values(data);
    return { ok: true };
  });

export const deleteSurgery = createServerFn({ method: "POST" })
  .validator((d: { id: string }) => d)
  .handler(async ({ data }) => {
    const db = await getDb();
    await db.delete(schema.surgeries).where(eq(schema.surgeries.id, data.id));
    return { ok: true };
  });

// ---------------- Exames ----------------

export const addExam = createServerFn({ method: "POST" })
  .validator((d: Omit<Exam, "createdAt">) => d)
  .handler(async ({ data }) => {
    const db = await getDb();
    await db.insert(schema.exams).values({ ...data, createdAt: new Date() });
    return { ok: true };
  });

export const deleteExam = createServerFn({ method: "POST" })
  .validator((d: { id: string }) => d)
  .handler(async ({ data }) => {
    const db = await getDb();
    await db.delete(schema.exams).where(eq(schema.exams.id, data.id));
    return { ok: true };
  });
