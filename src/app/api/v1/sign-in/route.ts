import { TRPCError } from "@trpc/server";
import { signInSchema } from "@/lib/sign-in";
import { createSession } from "@/server/session";
import { createSignInCaller } from "@/server/sign-in";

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

	const credentials = signInSchema.safeParse(body);
	if (!credentials.success) {
		return Response.json({ message: "Revise os dados de acesso." }, { status: 400 });
	}

	try {
		const account = await createSignInCaller({}).signIn(credentials.data);
		await createSession(account.id);
		return Response.json(account, { headers: { "Cache-Control": "no-store" } });
	} catch (error) {
		if (error instanceof TRPCError && error.code === "UNAUTHORIZED") {
			return Response.json({ message: "E-mail ou senha inválidos." }, { status: 401 });
		}

		return Response.json({ message: "Não foi possível entrar. Tente novamente." }, { status: 500 });
	}
}
