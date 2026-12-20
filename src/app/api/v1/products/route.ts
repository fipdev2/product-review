import { TRPCError } from "@trpc/server";
import { createProductSchema } from "@/lib/products";
import { createProductsCaller } from "@/server/products";

export const runtime = "nodejs";

export async function GET(request: Request) {
	const searchParams = new URL(request.url).searchParams;
	const invalidQuery = { message: "Revise o limite ou o cursor da consulta." };
	if (
		searchParams.getAll("limit").length > 1 ||
		searchParams.getAll("cursor").length > 1
	) {
		return Response.json(invalidQuery, { status: 400 });
	}

	try {
		const { products, nextCursor } = await createProductsCaller({}).list({
			limit: searchParams.get("limit") ?? undefined,
			cursor: searchParams.get("cursor") ?? undefined,
		});
		const headers = new Headers();
		if (nextCursor) headers.set("X-Next-Cursor", nextCursor);
		return Response.json(products, { headers });
	} catch (error) {
		if (error instanceof TRPCError && error.code === "BAD_REQUEST") {
			return Response.json(invalidQuery, { status: 400 });
		}
		return Response.json(
			{ message: "Não foi possível carregar os produtos." },
			{ status: 500 },
		);
	}
}

export async function POST(request: Request) {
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

	const input = createProductSchema.safeParse(body);
	if (!input.success) {
		return Response.json(
			{ message: "Revise os dados do produto." },
			{ status: 400 },
		);
	}

	try {
		const product = await createProductsCaller({}).create(input.data);
		return Response.json(product, { status: 201 });
	} catch {
		return Response.json(
			{ message: "Não foi possível criar o produto." },
			{ status: 500 },
		);
	}
}
