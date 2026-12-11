import { ArrowLeft, ArrowUpRight, Star } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductImage } from "@/components/products/product-image";
import { feedbackScores, type ProductFeedback } from "@/lib/feedback";
import { productIdSchema } from "@/lib/products";
import { getProductFeedback } from "@/server/feedback";
import { getProductById } from "@/server/products";
import { getCurrentAccount } from "@/server/session";
import { FeedbackForm } from "./feedback-form";

const feedbackDate = new Intl.DateTimeFormat("pt-BR", {
	dateStyle: "medium",
	timeZone: "America/Sao_Paulo",
});

function FeedbackItem({ feedback }: { feedback: ProductFeedback }) {
	return (
		<li className="space-y-3 py-5">
			<div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2">
				<div className="flex flex-wrap items-center gap-3">
					<span className="flex items-center gap-0.5" aria-hidden="true">
						{feedbackScores.map((score) => (
							<Star
								key={score}
								size={16}
								className={
									score <= feedback.score
										? "fill-(--accent) text-foreground"
										: "text-input"
								}
							/>
						))}
					</span>
					<span className="text-sm font-bold tabular-nums">
						{feedback.score} de 5
					</span>
				</div>
				<time
					dateTime={feedback.createdAt}
					className="text-sm text-muted-foreground"
				>
					{feedbackDate.format(new Date(feedback.createdAt))}
				</time>
			</div>
			<p className="max-w-prose whitespace-pre-wrap wrap-anywhere leading-relaxed text-foreground">
				{feedback.comment}
			</p>
		</li>
	);
}

export default async function ProductPage({
	params,
}: {
	params: Promise<{ id: string }>;
}) {
	const { id } = await params;
	const validId = productIdSchema.safeParse(id);
	if (!validId.success) notFound();

	const product = await getProductById(validId.data);
	if (!product) notFound();

	const [feedback, account] = await Promise.all([
		getProductFeedback(product.id),
		getCurrentAccount(),
	]);

	return (
		<div className="mx-auto max-w-5xl px-5 py-8 sm:px-8 sm:py-12">
			<Link
				href="/"
				className="mb-6 inline-flex items-center gap-2 rounded text-sm font-bold text-primary hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none"
			>
				<ArrowLeft size={17} aria-hidden="true" />
				Todos os produtos
			</Link>

			<article className="grid items-center gap-6 sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)] sm:gap-10">
				<ProductImage
					src={product.imageUrl}
					alt={product.name}
					className="rounded-xl"
				/>
				<div className="min-w-0 space-y-5">
					<h1 className="wrap-anywhere text-4xl leading-tight font-extrabold tracking-tight sm:text-5xl">
						{product.name}
					</h1>
					{product.description && (
						<p className="max-w-prose whitespace-pre-wrap wrap-anywhere leading-relaxed text-muted-foreground">
							{product.description}
						</p>
					)}
					<a
						href={product.externalLink}
						className="inline-flex items-center gap-2 rounded font-bold text-primary underline decoration-primary/40 underline-offset-4 hover:decoration-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none"
					>
						Ver produto
						<ArrowUpRight size={17} aria-hidden="true" />
					</a>
				</div>
			</article>

			<section
				aria-labelledby="product-feedback"
				className="mt-9 border-t border-input/40 pt-7 sm:mt-12"
			>
				<h2
					id="product-feedback"
					className="text-2xl font-extrabold tracking-tight"
				>
					Avaliações
				</h2>
				{feedback.length > 0 ? (
					<ul className="divide-y divide-input/40">
						{feedback.map((item) => (
							<FeedbackItem key={item.id} feedback={item} />
						))}
					</ul>
				) : (
					<p className="mt-3 leading-relaxed text-muted-foreground">
						Ainda não há avaliações.
					</p>
				)}
			</section>

			<section
				aria-labelledby="write-feedback"
				className="mt-8 max-w-2xl rounded-xl bg-muted px-5 py-6 sm:px-7"
			>
				<h2
					id="write-feedback"
					className="mb-4 text-xl font-extrabold tracking-tight"
				>
					Sua avaliação
				</h2>
				{account ? (
					<FeedbackForm productId={product.id} />
				) : (
					<Link
						href="/auth/sign-in"
						className="inline-flex h-11 items-center rounded-lg bg-primary px-4 text-sm font-bold text-primary-foreground hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none"
					>
						Entre para avaliar
					</Link>
				)}
			</section>
		</div>
	);
}
