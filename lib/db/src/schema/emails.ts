import { pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const emailsTable = pgTable("email_captures", {
  id: serial("id").primaryKey(),
  email: text("email").notNull(),
  sessionOutcome: text("session_outcome").notNull(),
  answerPath: text("answer_path"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertEmailSchema = createInsertSchema(emailsTable).omit({ id: true, createdAt: true });
export type InsertEmail = z.infer<typeof insertEmailSchema>;
export type EmailCapture = typeof emailsTable.$inferSelect;
