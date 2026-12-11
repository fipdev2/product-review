import "server-only";

import { createClient } from "@supabase/supabase-js";

export function createSupabaseServerClient() {
	const url = process.env.SUPABASE_URL;
	const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

	if (!url || !key) {
		throw new Error("Missing Supabase server configuration.");
	}

	return createClient(url, key, {
		auth: {
			autoRefreshToken: false,
			detectSessionInUrl: false,
			persistSession: false,
		},
	});
}
