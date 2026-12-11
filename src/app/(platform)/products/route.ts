import { createHash, timingSafeEqual } from "node:crypto";
import { createProductSchema } from "@/lib/products";
import { createProductsCaller } from "@/server/products";

export const runtime = "nodejs";

function tokenDigest(token: string) {
	return createHash("sha256").update(token).digest();
}

export async function POST(request: Request) {
	const expectedToken = process.env.PRODUCTS_WRITE_TOKEN?.trim();
	if (!expectedToken) {
		return Response.json(
			{ message: "A inserção de produtos está indisponível." },
			{ status: 503 },
		);
	}

	const receivedToken = request.headers
		.get("authorization")
		?.match(/^Bearer ([^\s,]+)$/i)?.[1];
	if (
		!receivedToken ||
		!timingSafeEqual(tokenDigest(receivedToken), tokenDigest(expectedToken))
	) {
		return Response.json(
			{ message: "Credencial de inserção inválida." },
			{ status: 401 },
		);
	}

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
