import "server-only";

import { TRPCError } from "@trpc/server";
import { nanoid } from "nanoid";
import { z } from "zod";
import {
	createProductSchema,
	type Product,
	type ProductPage,
	productIdSchema,
} from "@/lib/products";
import { createSupabaseServerClient } from "@/server/supabase";
import { t } from "@/server/trpc";

const productColumns = "id, name, description, image_url, external_link";
const productCursorSchema = z.tuple([
	z.iso.datetime({ offset: true }),
	productIdSchema,
]);
const listProductsSchema = z.strictObject({
	limit: z.preprocess(
		(value) =>
			typeof value === "string" && /^\d{1,2}$/.test(value)
				? Number(value)
				: value,
		z.number().int().min(1).max(50).default(20),
	),
	cursor: z
		.string()
		.regex(/^[A-Za-z0-9_-]{1,160}$/)
		.optional(),
});

type ProductRow = {
	id: string;
	name: string;
	description: string | null;
	image_url: string;
	external_link: string;
};

function toProduct(row: ProductRow): Product {
	return {
		id: row.id,
		name: row.name,
		description: row.description,
		imageUrl: row.image_url,
		externalLink: row.external_link,
	};
}

function decodeCursor(cursor: string): z.infer<typeof productCursorSchema> {
	try {
		const json: unknown = JSON.parse(
			Buffer.from(cursor, "base64url").toString("utf8"),
		);
		return productCursorSchema.parse(json);
	} catch {
		throw new TRPCError({ code: "BAD_REQUEST" });
	}
}

export async function getProductById(id: string): Promise<Product | null> {
	const { data, error } = await createSupabaseServerClient()
		.from("products")
		.select(productColumns)
		.eq("id", id)
		.maybeSingle();

	if (error) {
		console.error("Failed to read product", { code: error.code });
		throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
	}

	return data ? toProduct(data) : null;
}

const productsRouter = t.router({
	list: t.procedure
		.input(listProductsSchema)
		.query(async ({ input }): Promise<ProductPage> => {
			const { cursor, limit } = input;
			const position = cursor ? decodeCursor(cursor) : null;
			const query = createSupabaseServerClient()
				.from("products")
				.select(`${productColumns}, created_at`)
				.order("created_at", { ascending: false })
				.order("id", { ascending: false })
				.limit(limit + 1);

			if (position) {
				const [createdAt, id] = position;
				query
					.lte("created_at", createdAt)
					.or(
						`created_at.lt.${createdAt},and(created_at.eq.${createdAt},id.lt.${id})`,
					);
			}

			const { data, error } = await query;
			if (error) {
				console.error("Failed to list products", { code: error.code });
				throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
			}

			const last = data.length > limit ? data[limit - 1] : undefined;
			return {
				products: data.slice(0, limit).map(toProduct),
				nextCursor: last
					? Buffer.from(JSON.stringify([last.created_at, last.id])).toString(
							"base64url",
						)
					: null,
			};
		}),
	create: t.procedure
		.input(createProductSchema)
		.mutation(async ({ input }): Promise<Product> => {
			const { data, error } = await createSupabaseServerClient()
				.from("products")
				.insert({
					id: nanoid(),
					name: input.name,
					description: input.description || null,
					image_url: input.imageUrl,
					external_link: input.externalLink,
				})
				.select(productColumns)
				.single();

			if (error) {
				console.error("Failed to create product", { code: error.code });
				throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
			}

			return toProduct(data);
		}),
});

export const createProductsCaller = t.createCallerFactory(productsRouter);
