import { z } from "zod";

// normalize once here so "A@b.com " and "a@b.com" are the same account
const email = z.string().trim().toLowerCase().pipe(z.email("A valid email is required"));

const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters"),
  email,
  password: z.string().min(6, "Password must be at least 6 characters"),
});

const loginSchema = z.object({
  email,
  password: z.string().min(1, "Password is required"),
});

export { registerSchema, loginSchema };
