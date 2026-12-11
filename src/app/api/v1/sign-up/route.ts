import { TRPCError } from "@trpc/server";
import { signUpSchema } from "@/lib/sign-up";
import { createCaller } from "@/server/router";

export const runtime = "nodejs";

export async function POST(request: Request) {
	const contentType = request.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase();

	if (contentType !== "application/json") {
		return Response.json({ message: "Envie os dados no formato JSON." }, { status: 400 });
	}

	let body: unknown;

	try {
		body = await request.json();
	} catch {
		return Response.json({ message: "O corpo da requisição contém JSON inválido." }, { status: 400 });
	}

	const input = signUpSchema.safeParse(body);
	if (!input.success) {
		return Response.json({ message: "Revise os dados do cadastro." }, { status: 400 });
	}

	try {
		const account = await createCaller({}).signUp(input.data);
		return Response.json(account, { status: 201 });
	} catch (error) {
		if (error instanceof TRPCError && error.code === "CONFLICT") {
			return Response.json({ message: "Já existe uma conta com este e-mail." }, { status: 409 });
		}

		return Response.json({ message: "Não foi possível criar sua conta. Tente novamente." }, { status: 500 });
	}
}
