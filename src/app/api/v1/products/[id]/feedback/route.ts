import { TRPCError } from "@trpc/server";
import { feedbackSchema } from "@/lib/feedback";
import { productIdSchema } from "@/lib/products";
import { createFeedbackCaller } from "@/server/feedback";

export const runtime = "nodejs";

export async function POST(
	request: Request,
	{ params }: { params: Promise<{ id: string }> },
) {
	const contentType = request.headers
		.get("content-type")
		?.split(";")[0]
		?.trim()
		.toLowerCase();
	if (contentType !== "application/json") {
		return Response.json(
			{ message: "Envie os dados no formato JSON." },
			{ status: 400 },
		);
	}

	let body: unknown;
	try {
		body = await request.json();
	} catch {
		return Response.json(
			{ message: "O corpo da requisição contém JSON inválido." },
			{ status: 400 },
		);
	}

	const { id } = await params;
	const productId = productIdSchema.safeParse(id);
	const feedback = feedbackSchema.safeParse(body);
	if (!productId.success || !feedback.success) {
		return Response.json(
			{ message: "Revise os dados da avaliação." },
			{ status: 400 },
		);
	}

	try {
		const created = await createFeedbackCaller({}).create({
			productId: productId.data,
			feedback: feedback.data,
		});
		return Response.json(created, { status: 201 });
	} catch (error) {
		if (error instanceof TRPCError) {
			if (error.code === "UNAUTHORIZED") {
				return Response.json(
					{ message: "Entre na sua conta para publicar a avaliação." },
					{ status: 401 },
				);
			}
			if (error.code === "NOT_FOUND") {
				return Response.json(
					{ message: "Produto não encontrado." },
					{ status: 404 },
				);
			}
		}

		return Response.json(
			{ message: "Não foi possível publicar a avaliação. Tente novamente." },
			{ status: 500 },
		);
	}
}
