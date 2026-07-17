import {
  pgTable,
  text,
  integer,
  boolean,
  real,
  timestamp,
} from "drizzle-orm/pg-core";

// Modelos do domínio Girassol. Este é um banco de exemplo (PGlite em memória),
// usado apenas para simular consultas e persistências reais via Drizzle ORM.

export const symptoms = pgTable("symptoms", {
  id: text("id").primaryKey(),
  date: text("date").notNull(), // yyyy-mm-dd
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  pain: integer("pain").notNull(), // 0-10
  painLocation: text("pain_location"), // abdome | pelve | lombar | pernas | outro
  bloating: boolean("bloating").notNull().default(false),
  bleeding: text("bleeding").notNull().default("none"), // none | spotting | light | heavy
  nausea: boolean("nausea").notNull().default(false),
  painSex: boolean("pain_sex").notNull().default(false),
  painPoop: boolean("pain_poop").notNull().default(false),
  painPee: boolean("pain_pee").notNull().default(false),
  mood: integer("mood").notNull(), // 1-5
  energy: integer("energy").notNull(), // 1-5
  notes: text("notes"),
});

export const periods = pgTable("periods", {
  id: text("id").primaryKey(),
  start: text("start").notNull(), // yyyy-mm-dd
  end: text("end"),
});

export const medications = pgTable("medications", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  dose: text("dose").notNull().default(""),
  frequency: text("frequency").notNull().default(""),
  times: text("times").array().notNull().default([]),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const medLogs = pgTable("med_logs", {
  id: text("id").primaryKey(),
  medId: text("med_id").notNull(),
  date: text("date").notNull(), // yyyy-mm-dd
  time: text("time").notNull(), // HH:mm
});

export const appointments = pgTable("appointments", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  doctor: text("doctor"),
  date: text("date").notNull(), // yyyy-mm-dd
  time: text("time"),
  notes: text("notes"),
});

export const sleep = pgTable("sleep", {
  id: text("id").primaryKey(),
  date: text("date").notNull(), // yyyy-mm-dd
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  hours: real("hours").notNull(),
  quality: integer("quality").notNull(), // 1-5
  notes: text("notes"),
});

export const food = pgTable("food", {
  id: text("id").primaryKey(),
  date: text("date").notNull(), // yyyy-mm-dd
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  meal: text("meal").notNull(), // cafe | almoco | jantar | lanche
  description: text("description").notNull(),
  triggers: text("triggers").array().notNull().default([]),
  notes: text("notes"),
});

export const exercise = pgTable("exercise", {
  id: text("id").primaryKey(),
  date: text("date").notNull(), // yyyy-mm-dd
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  type: text("type").notNull(),
  minutes: integer("minutes").notNull(),
  intensity: text("intensity").notNull(), // leve | moderado | intenso
  notes: text("notes"),
});

export const surgeries = pgTable("surgeries", {
  id: text("id").primaryKey(),
  date: text("date").notNull(), // yyyy-mm-dd
  name: text("name").notNull(),
  hospital: text("hospital"),
  surgeon: text("surgeon"),
  notes: text("notes"),
});

export const exams = pgTable("exams", {
  id: text("id").primaryKey(),
  date: text("date").notNull(), // yyyy-mm-dd
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  name: text("name").notNull(),
  fileName: text("file_name").notNull(),
  fileType: text("file_type").notNull(),
  dataUrl: text("data_url").notNull(),
  notes: text("notes"),
});
