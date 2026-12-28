import * as z from "zod";

/** Validates user profile fields accepted during Better Auth create and update hooks. */
export const userSchema = z.object({
  name: z.string().trim().max(50),
  email: z.string().trim().toLowerCase().pipe(z.email()),
}).partial();


export type User = z.infer<typeof userSchema>;
