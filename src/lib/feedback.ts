import { z } from "zod";

export const feedbackScores = [1, 2, 3, 4, 5] as const;

export const feedbackSchema = z.strictObject({
	score: z
		.number()
		.int()
		.min(1, "Escolha uma nota de 1 a 5.")
		.max(5, "Escolha uma nota de 1 a 5."),
	comment: z
		.string()
		.trim()
		.min(1, "Escreva um comentário.")
		.refine(
			(comment) => Array.from(comment).length <= 2000,
			"Use até 2.000 caracteres.",
		)
		.refine(
			(comment) => !comment.includes("\0"),
			"O comentário contém um caractere inválido.",
		),
});

export type FeedbackInput = z.input<typeof feedbackSchema>;

export type ProductFeedback = FeedbackInput & {
	id: string;
	createdAt: string;
};
