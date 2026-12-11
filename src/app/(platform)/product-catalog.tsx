"use client";

import {
	QueryClient,
	QueryClientProvider,
	useInfiniteQuery,
} from "@tanstack/react-query";
import { ArrowRight, PackageOpen } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ProductImage } from "@/components/products/product-image";
import { Button } from "@/components/ui/button";
import type { Product, ProductPage } from "@/lib/products";
import styles from "./product-catalog.module.css";

function CatalogHeader({
	latest,
	loading = false,
}: {
	latest?: Product;
	loading?: boolean;
}) {
	return (
		<header className={styles.hero} data-featured={loading || Boolean(latest)}>
			<div className={styles.intro}>
				<h1 id="products-heading">Explore os produtos</h1>
				<p>Encontre detalhes dos produtos e avaliações da comunidade.</p>
			</div>
			{loading ? (
				<div className={styles.featureSkeleton} aria-hidden="true">
					<div className={styles.skeletonImage} />
					<div className={styles.skeletonLines}>
						<div />
						<div />
					</div>
				</div>
			) : latest ? (
				<Link
					className={styles.feature}
					href={`/products/${latest.id}`}
					aria-labelledby={`product-${latest.id}`}
					prefetch={false}
				>
					<ProductImage
						alt=""
						className={styles.featureImage}
						loading="eager"
						src={latest.imageUrl}
					/>
					<div className={styles.featureCopy}>
						<p className={styles.featureLabel}>Mais recente</p>
						<h2 id={`product-${latest.id}`}>{latest.name}</h2>
						{latest.description && (
							<p className={styles.description}>{latest.description}</p>
						)}
						<span className={styles.featureAction} aria-hidden="true">
							Ver detalhes <ArrowRight size={16} />
						</span>
					</div>
				</Link>
			) : null}
		</header>
	);
}

export function CatalogSkeleton() {
	return (
		<>
			<CatalogHeader loading />
			<div className={styles.catalog} role="status">
				<span className="sr-only">Carregando produtos…</span>
				<div aria-hidden="true" className={styles.grid}>
					{[0, 1, 2].map((item) => (
						<div className={styles.skeletonCard} key={item}>
							<div className={styles.skeletonImage} />
							<div className={styles.skeletonLines}>
								<div />
								<div />
							</div>
						</div>
					))}
				</div>
			</div>
		</>
	);
}

function CatalogItem({ product }: { product: Product }) {
	return (
		<li className={styles.item}>
			<Link
				className={styles.product}
				href={`/products/${product.id}`}
				aria-labelledby={`product-${product.id}`}
				prefetch={false}
			>
				<ProductImage
					alt=""
					className={styles.productImage}
					src={product.imageUrl}
				/>
				<div className={styles.productCopy}>
					<div className={styles.productHeading}>
						<h3 id={`product-${product.id}`}>{product.name}</h3>
						<ArrowRight
							className={styles.productArrow}
							aria-hidden="true"
							size={18}
						/>
					</div>
					{product.description && (
						<p className={styles.description}>{product.description}</p>
					)}
				</div>
			</Link>
		</li>
	);
}

async function fetchProductsPage(
	cursor: string | null,
	signal: AbortSignal,
): Promise<ProductPage> {
	const params = new URLSearchParams();
	if (cursor) params.set("cursor", cursor);
	const response = await fetch(
		`/api/v1/products${params.size ? `?${params}` : ""}`,
		{ signal },
	);
	if (!response.ok) throw new Error("Não foi possível carregar os produtos.");

	const products: Product[] = await response.json();
	return { products, nextCursor: response.headers.get("X-Next-Cursor") };
}

type ProductCatalogProps = { initialPage: ProductPage | null };

function ProductList({ initialPage }: ProductCatalogProps) {
	const sentinel = useRef<HTMLDivElement>(null);
	const {
		data,
		fetchNextPage,
		hasNextPage,
		isFetching,
		isFetchNextPageError,
		refetch,
	} = useInfiniteQuery({
		queryKey: ["products"],
		queryFn: ({ pageParam, signal }) => fetchProductsPage(pageParam, signal),
		initialPageParam: null as string | null,
		initialData: initialPage
			? { pages: [initialPage], pageParams: [null] }
			: undefined,
		enabled: initialPage !== null,
		getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
		retry: false,
		staleTime: Infinity,
	});

	useEffect(() => {
		if (
			!hasNextPage ||
			isFetching ||
			isFetchNextPageError ||
			typeof IntersectionObserver === "undefined"
		)
			return;
		const target = sentinel.current;
		if (!target) return;

		const observer = new IntersectionObserver(
			(entries) => {
				if (entries.some((entry) => entry.isIntersecting)) {
					void fetchNextPage({ cancelRefetch: false });
				}
			},
			{ rootMargin: "240px 0px" },
		);
		observer.observe(target);
		return () => observer.disconnect();
	}, [fetchNextPage, hasNextPage, isFetching, isFetchNextPageError]);

	if (!data) {
		return (
			<>
				<CatalogHeader />
				<div className={styles.notice}>
					<p role={isFetching ? "status" : "alert"}>
						{isFetching
							? "Carregando produtos…"
							: "Não foi possível carregar os produtos."}
					</p>
					<Button
						aria-disabled={isFetching}
						className="aria-disabled:opacity-60"
						onClick={() => {
							if (!isFetching) void refetch();
						}}
					>
						{isFetching ? "Carregando…" : "Tentar novamente"}
					</Button>
				</div>
			</>
		);
	}

	const [latest, ...products] = data.pages.flatMap((page) => page.products);

	return (
		<>
			<CatalogHeader latest={latest} />
			{!latest && (
				<div className={styles.notice}>
					<span className={styles.noticeIcon}>
						<PackageOpen aria-hidden="true" size={24} />
					</span>
					<p>Ainda não há produtos no catálogo.</p>
				</div>
			)}
			{products.length > 0 && (
				<section className={styles.catalog} aria-labelledby="catalog-heading">
					<div className={styles.catalogHeading}>
						<h2 id="catalog-heading">Catálogo</h2>
						<p>Mais recentes primeiro</p>
					</div>
					<ul className={styles.grid}>
						{products.map((product) => (
							<CatalogItem key={product.id} product={product} />
						))}
					</ul>
				</section>
			)}
			{latest && (
				<p role="status" className="sr-only">
					{isFetching
						? "Carregando mais produtos…"
						: products.length
							? `${products.length + 1} produtos exibidos.`
							: "1 produto exibido."}
				</p>
			)}
			{hasNextPage && (
				<div className={styles.pagination} ref={sentinel}>
					{isFetchNextPageError && (
						<p role="alert">Não foi possível carregar mais produtos.</p>
					)}
					<Button
						aria-disabled={isFetching}
						className="aria-disabled:opacity-60"
						onClick={() => {
							if (!isFetching) void fetchNextPage({ cancelRefetch: false });
						}}
					>
						{isFetching
							? "Carregando…"
							: isFetchNextPageError
								? "Tentar novamente"
								: "Carregar mais"}
					</Button>
				</div>
			)}
		</>
	);
}

export function ProductCatalog(props: ProductCatalogProps) {
	const [queryClient] = useState(() => new QueryClient());
	return (
		<QueryClientProvider client={queryClient}>
			<ProductList {...props} />
		</QueryClientProvider>
	);
}
