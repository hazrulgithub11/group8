import { z } from "zod";

const email = z.string().trim().toLowerCase().max(254).pipe(z.email());
const password = z.string().max(128);

export const registerCustomerSchema = z.object({
  email: email.refine((value) => !value.endsWith("@quote.invalid"), "Enter a different email address."),
  password: password.min(15),
}).strict();

export const loginCustomerSchema = z.object({
  email,
  password: password.min(1),
}).strict();
