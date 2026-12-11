import type { Metadata } from "next";
import { Suspense } from "react";
import type { ProductPage } from "@/lib/products";
import { createProductsCaller } from "@/server/products";
import { CatalogSkeleton, ProductCatalog } from "./product-catalog";
import styles from "./product-catalog.module.css";

export const metadata: Metadata = { title: "Produtos" };

async function ProductsSection() {
	let initialPage: ProductPage | null;
	try {
		initialPage = await createProductsCaller({}).list({});
	} catch {
		initialPage = null;
	}
	return <ProductCatalog initialPage={initialPage} />;
}

export default function Home() {
	return (
		<section className={styles.page} aria-labelledby="products-heading">
			<Suspense fallback={<CatalogSkeleton />}>
				<ProductsSection />
			</Suspense>
		</section>
	);
}
