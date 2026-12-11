import "server-only";

import { TRPCError } from "@trpc/server";
import { nanoid } from "nanoid";
import { z } from "zod";
import { feedbackSchema, type ProductFeedback } from "@/lib/feedback";
import { productIdSchema } from "@/lib/products";
import { getProductById } from "@/server/products";
import { getCurrentAccount } from "@/server/session";
import { createSupabaseServerClient } from "@/server/supabase";
import { t } from "@/server/trpc";

const feedbackColumns = "id,score,comment,created_at";
const batchSize = 100;

type FeedbackRow = Omit<ProductFeedback, "createdAt"> & { created_at: string };

function toProductFeedback(row: FeedbackRow): ProductFeedback {
	return {
		id: row.id,
		score: row.score,
		comment: row.comment,
		createdAt: row.created_at,
	};
}

export async function getProductFeedback(
	productId: string,
): Promise<ProductFeedback[]> {
	const supabase = createSupabaseServerClient();
	const feedback: ProductFeedback[] = [];
	let cursor: FeedbackRow | undefined;

	for (;;) {
		let query = supabase
			.from("products_feedbacks")
			.select(feedbackColumns)
			.eq("product_id", productId)
			.order("created_at", { ascending: false })
			.order("id", { ascending: false })
			.limit(batchSize);

		if (cursor) {
			const { created_at, id } = cursor;
			query = query.or(
				`created_at.lt.${created_at},and(created_at.eq.${created_at},id.lt.${id})`,
			);
		}

		const { data, error } = await query;
		if (error) {
			console.error("Failed to list product feedback", { code: error.code });
			throw new Error("Could not list product feedback.");
		}

		feedback.push(...data.map(toProductFeedback));
		if (data.length < batchSize) {
			return feedback;
		}

		cursor = data.at(-1);
	}
}

const feedbackRouter = t.router({
	create: t.procedure
		.input(z.object({ productId: productIdSchema, feedback: feedbackSchema }))
		.mutation(async ({ input: { productId, feedback } }) => {
			const account = await getCurrentAccount();
			if (!account) {
				throw new TRPCError({ code: "UNAUTHORIZED" });
			}

			if (!(await getProductById(productId))) {
				throw new TRPCError({ code: "NOT_FOUND" });
			}

			const supabase = createSupabaseServerClient();
			const { data, error } = await supabase
				.from("products_feedbacks")
				.insert({
					id: nanoid(),
					score: feedback.score,
					comment: feedback.comment,
					created_by: account.id,
					product_id: productId,
				})
				.select(feedbackColumns)
				.single();

			if (!error) {
				return toProductFeedback(data);
			}

			if (error.code === "23503") {
				if (error.message.includes("products_feedbacks_product_id_fkey")) {
					throw new TRPCError({ code: "NOT_FOUND" });
				}
				if (error.message.includes("products_feedbacks_created_by_fkey")) {
					throw new TRPCError({ code: "UNAUTHORIZED" });
				}
			}

			console.error("Failed to insert product feedback", { code: error.code });
			throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
		}),
});

export const createFeedbackCaller = t.createCallerFactory(feedbackRouter);
