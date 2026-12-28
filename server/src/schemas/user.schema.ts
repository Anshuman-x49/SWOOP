import * as z from "zod";

export const userSchema = z.object({
  name: z.string().trim().max(50),
  email: z.string().trim().toLowerCase().pipe(z.email()),
}).partial();


export type User = z.infer<typeof userSchema>;
