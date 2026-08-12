import { pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const ipSessionsTable = pgTable("ip_sessions", {
  id: serial("id").primaryKey(),
  userStatus: text("user_status").notNull(),
  answerPath: text("answer_path"),
  outcome: text("outcome").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertIpSessionSchema = createInsertSchema(ipSessionsTable).omit({ id: true, createdAt: true });
export type InsertIpSession = z.infer<typeof insertIpSessionSchema>;
export type IpSession = typeof ipSessionsTable.$inferSelect;
