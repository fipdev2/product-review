import { z } from "zod";

const bcryptPasswordLimit = 72;
const textEncoder = new TextEncoder();

export const signInSchema = z.strictObject({
	email: z
		.string()
		.trim()
		.toLowerCase()
		.pipe(z.email("Informe um e-mail válido.").max(254, "Use até 254 caracteres.")),
	password: z
		.string()
		.min(1, "Informe sua senha.")
		.refine((password) => textEncoder.encode(password).byteLength <= bcryptPasswordLimit, {
			error: "A senha deve ocupar até 72 bytes.",
		}),
});

export type SignInInput = z.input<typeof signInSchema>;
