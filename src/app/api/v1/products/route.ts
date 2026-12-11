import { TRPCError } from "@trpc/server";
import { createProductsCaller } from "@/server/products";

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
