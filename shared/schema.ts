import { pgTable, text, serial, integer, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

// Resume Analysis Result Schema
export const analysisResultSchema = z.object({
  atsScore: z.number().min(0).max(100),
  matchedSkills: z.array(z.string()),
  missingSkills: z.array(z.string()),
  strengths: z.array(z.string()),
  weaknesses: z.array(z.string()),
  suggestions: z.array(z.string()),
  summary: z.string(),
});

export type AnalysisResult = z.infer<typeof analysisResultSchema>;

// Job Description Input Schema (for the non-file parts)
export const analysisInputSchema = z.object({
  jobDescription: z.string().min(10, "Job description is too short"),
  jobTitle: z.string().min(2, "Job title is required"),
});

export type AnalysisInput = z.infer<typeof analysisInputSchema>;
