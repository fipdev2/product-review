import "server-only";

import { TRPCError } from "@trpc/server";
import { genSalt, hash } from "bcryptjs";
import { nanoid } from "nanoid";
import { signUpSchema } from "@/lib/sign-up";
import { createSupabaseServerClient } from "@/server/supabase";
import { t } from "@/server/trpc";

const bcryptCost = 10;

const appRouter = t.router({
	signUp: t.procedure.input(signUpSchema).mutation(async ({ input }) => {
		const supabase = createSupabaseServerClient();
		const id = nanoid();
		const salt = await genSalt(bcryptCost);
		const passwordHash = await hash(input.password, salt);
		const saltHash = await hash(salt, bcryptCost);

		const { error } = await supabase.from("accounts").insert({
			id,
			first_name: input.firstName,
			last_name: input.lastName,
			email: input.email,
			password: passwordHash,
			salt: saltHash,
		});

		if (error?.code === "23505") {
			throw new TRPCError({ code: "CONFLICT" });
		}

		if (error) {
			console.error("Failed to insert account", { code: error.code });
			throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
		}

		return { id };
	}),
});

export const createCaller = t.createCallerFactory(appRouter);
