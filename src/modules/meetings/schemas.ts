import { z } from "zod";

export const meetingsInsertSchema = z.object({
  name: z.string().min(1, { message: "Name is required" }),
  agentId: z.string().min(1, { message: "Agent is required" }),
});

export const meetingsUpdateSchema = z.object({
  id: z.string().min(1, { message: "Id is required" }),
  name: z.string().min(1).optional(),
  agentId: z.string().min(1).optional(),
  status: z.enum(["upcoming", "active", "completed", "processing", "cancelled"]).optional(),
  endedAt: z.coerce.date().optional(),
});
