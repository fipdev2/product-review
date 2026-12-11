import "server-only";

import { TRPCError } from "@trpc/server";
import { compare } from "bcryptjs";
import { signInSchema } from "@/lib/sign-in";
import { createSupabaseServerClient } from "@/server/supabase";
import { t } from "@/server/trpc";

// The fallback uses the same bcrypt cost as sign-up.
const fallbackHash = "$2b$10$BvzSpBxP2K3IFYAwwEv.R.RZNtuUgyL6MNB.4MeAni2KQt1IhDq4a";

const signInRouter = t.router({
	signIn: t.procedure.input(signInSchema).mutation(async ({ input }) => {
		const supabase = createSupabaseServerClient();
		const { data: account, error } = await supabase
			.from("accounts")
			.select("id,password")
			.eq("email", input.email)
			.eq("active", true)
			.maybeSingle();

		if (error) {
			console.error("Failed to look up sign-in credentials", { code: error.code });
			throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
		}

		const passwordMatches = await compare(input.password, account?.password ?? fallbackHash);
		if (!account || !passwordMatches) {
			throw new TRPCError({ code: "UNAUTHORIZED" });
		}

		return { id: account.id };
	}),
});

export const createSignInCaller = t.createCallerFactory(signInRouter);
