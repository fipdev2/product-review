import { z } from "zod";

export type Product = {
	id: string;
	name: string;
	description: string | null;
	imageUrl: string;
	externalLink: string;
};

export type ProductPage = {
	products: Product[];
	nextCursor: string | null;
};

export const productIdSchema = z.string().regex(/^[A-Za-z0-9_-]{21}$/);

const httpsUrl = z
	.string()
	.trim()
	.pipe(z.url({ protocol: /^https$/, normalize: true }))
	.refine((value) => {
		try {
			const url = new URL(value);
			return !url.username && !url.password;
		} catch {
			return false;
		}
	});

export const createProductSchema = z.strictObject({
	name: z.string().trim().min(1),
	description: z.string().trim().optional(),
	image: httpsUrl,
	external_link: httpsUrl,
});
