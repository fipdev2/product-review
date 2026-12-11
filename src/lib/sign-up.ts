import { z } from "zod";

const bcryptPasswordLimit = 72;
const textEncoder = new TextEncoder();

export const signUpSchema = z
	.strictObject({
		firstName: z
			.string()
			.trim()
			.min(1, "Informe seu primeiro nome.")
			.max(100, "Use até 100 caracteres."),
		lastName: z
			.string()
			.trim()
			.min(1, "Informe seu sobrenome.")
			.max(100, "Use até 100 caracteres."),
		email: z
			.string()
			.trim()
			.toLowerCase()
			.pipe(z.email("Informe um e-mail válido.").max(254, "Use até 254 caracteres.")),
		password: z
			.string()
			.min(8, "Use pelo menos 8 caracteres.")
			.refine((password) => textEncoder.encode(password).byteLength <= bcryptPasswordLimit, {
				error: "A senha deve ocupar até 72 bytes. Alguns caracteres, como emojis, ocupam mais de um byte.",
			}),
		passwordConfirmation: z.string().min(1, "Confirme sua senha."),
	})
	.refine(({ password, passwordConfirmation }) => password === passwordConfirmation, {
		path: ["passwordConfirmation"],
		error: "As senhas precisam ser iguais.",
	});

export type SignUpInput = z.input<typeof signUpSchema>;
