import { ArrowLeft, ArrowUpRight, MessageSquare, Star } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductImage } from "@/components/products/product-image";
import { feedbackScores, type ProductFeedback } from "@/lib/feedback";
import { productIdSchema } from "@/lib/products";
import { getProductFeedback } from "@/server/feedback";
import { getProductById } from "@/server/products";
import { getCurrentAccount } from "@/server/session";
import styles from "./feedback.module.css";
import { FeedbackForm } from "./feedback-form";

const feedbackDate = new Intl.DateTimeFormat("pt-BR", {
	dateStyle: "medium",
	timeZone: "America/Sao_Paulo",
});
const ratingFormat = new Intl.NumberFormat("pt-BR", {
	minimumFractionDigits: 1,
	maximumFractionDigits: 1,
});

function FeedbackSummary({ feedback }: { feedback: ProductFeedback[] }) {
	const counts = [0, 0, 0, 0, 0];
	let total = 0;
	for (const { score } of feedback) {
		counts[score - 1] += 1;
		total += score;
	}

	const count = feedback.length;
	return (
		<div className={styles.summary}>
			{count > 0 && (
				<>
					<p className={styles.summaryLabel}>Nota média</p>
					<p className={styles.average}>
						<strong>{ratingFormat.format(total / count)}</strong>
						<span>de 5</span>
					</p>
				</>
			)}
			<p className={styles.count}>
				{count} {count === 1 ? "avaliação" : "avaliações"}
			</p>
			{count > 0 && (
				<ul aria-label="Distribuição das notas" className={styles.distribution}>
					{[...feedbackScores].reverse().map((score) => (
						<li key={score} className={styles.distributionRow}>
							<span className="sr-only">
								Nota {score} de 5: {counts[score - 1]}{" "}
								{counts[score - 1] === 1 ? "avaliação" : "avaliações"}
							</span>
							<span aria-hidden="true" className={styles.distributionScore}>
								{score} <Star size={12} />
							</span>
							<span aria-hidden="true" className={styles.track}>
								<span
									style={{ width: `${(counts[score - 1] / count) * 100}%` }}
								/>
							</span>
							<span aria-hidden="true">{counts[score - 1]}</span>
						</li>
					))}
				</ul>
			)}
		</div>
	);
}

function FeedbackItem({ feedback }: { feedback: ProductFeedback }) {
	return (
		<li className={styles.review}>
			<div className={styles.reviewMeta}>
				<div className={styles.reviewRating}>
					<span className={styles.stars} aria-hidden="true">
						{feedbackScores.map((score) => (
							<Star
								key={score}
								size={17}
								className={
									score <= feedback.score ? styles.filledStar : styles.emptyStar
								}
							/>
						))}
					</span>
					<span>
						<span className="sr-only">Nota </span>
						{feedback.score} de 5
					</span>
				</div>
				<time dateTime={feedback.createdAt}>
					{feedbackDate.format(new Date(feedback.createdAt))}
				</time>
			</div>
			<p className={styles.comment}>{feedback.comment}</p>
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

			<section aria-labelledby="product-feedback" className={styles.section}>
				<h2 id="product-feedback" className={styles.heading}>
					Avaliações
				</h2>
				<div className={styles.overview}>
					<FeedbackSummary feedback={feedback} />
					{feedback.length > 0 ? (
						<ul
							aria-label="Avaliações mais recentes"
							className={styles.reviews}
						>
							{feedback.map((item) => (
								<FeedbackItem key={item.id} feedback={item} />
							))}
						</ul>
					) : (
						<div className={styles.empty}>
							<MessageSquare aria-hidden="true" size={23} />
							<p>Seja a primeira pessoa a avaliar este produto.</p>
						</div>
					)}
				</div>

				<section aria-labelledby="write-feedback" className={styles.write}>
					<div>
						<h3 id="write-feedback">Sua avaliação</h3>
						<p>Conte como foi usar este produto.</p>
					</div>
					{account ? (
						<FeedbackForm productId={product.id} />
					) : (
						<Link href="/auth/sign-in" className={styles.signIn}>
							Entrar para avaliar
						</Link>
					)}
				</section>
			</section>
		</div>
	);
}
