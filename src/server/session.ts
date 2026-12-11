import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { cache } from "react";
import { z } from "zod";
import { createSupabaseServerClient } from "@/server/supabase";

const sessionCookieName = "product-review-session";
const sessionVersion = "v1";
const sessionDurationSeconds = 7 * 24 * 60 * 60;
const sessionTokenPattern = /^v1\.([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]{43})$/;
const sessionPayloadSchema = z.object({
	accountId: z.string().min(1),
	expiresAt: z.int(),
});

type CurrentAccount = {
	id: string;
	firstName: string;
	lastName: string;
	email: string;
};

function signSessionPayload(payload: string): string {
	const secret = process.env.SESSION_SECRET;
	if (!secret || Buffer.byteLength(secret) < 32) {
		throw new Error("SESSION_SECRET must be at least 32 bytes.");
	}

	return createHmac("sha256", secret).update(`${sessionVersion}.${payload}`).digest("base64url");
}

function readAccountId(token: string): string | null {
	const match = sessionTokenPattern.exec(token);
	if (!match) {
		return null;
	}

	const [, payload, signature] = match;
	const expectedSignature = signSessionPayload(payload);
	if (!timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature))) {
		return null;
	}

	let decoded: unknown;
	try {
		decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
	} catch {
		return null;
	}

	const session = sessionPayloadSchema.safeParse(decoded);
	if (!session.success || session.data.expiresAt <= Date.now()) {
		return null;
	}

	return session.data.accountId;
}

export async function createSession(accountId: string) {
	const expiresAt = Date.now() + sessionDurationSeconds * 1000;
	const payload = Buffer.from(JSON.stringify({ accountId, expiresAt })).toString("base64url");
	const signature = signSessionPayload(payload);
	const cookieStore = await cookies();

	cookieStore.set(sessionCookieName, `${sessionVersion}.${payload}.${signature}`, {
		httpOnly: true,
		secure: process.env.NODE_ENV === "production",
		sameSite: "lax",
		path: "/",
		maxAge: sessionDurationSeconds,
	});
}

export const getCurrentAccount = cache(async (): Promise<CurrentAccount | null> => {
	const cookieStore = await cookies();
	const token = cookieStore.get(sessionCookieName)?.value;
	const accountId = token ? readAccountId(token) : null;
	if (!accountId) {
		return null;
	}

	const supabase = createSupabaseServerClient();
	const { data: account, error } = await supabase
		.from("accounts")
		.select("id,first_name,last_name,email")
		.eq("id", accountId)
		.eq("active", true)
		.maybeSingle();

	if (error) {
		console.error("Failed to look up the signed-in account", { code: error.code });
		throw new Error("Failed to load the signed-in account.");
	}

	if (!account) {
		return null;
	}

	return { id: account.id, firstName: account.first_name, lastName: account.last_name, email: account.email };
});
