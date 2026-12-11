"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Star } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
	type FeedbackInput,
	feedbackSchema,
	feedbackScores,
} from "@/lib/feedback";

const defaultError = "Não foi possível publicar a avaliação. Tente novamente.";

export function FeedbackForm({ productId }: { productId: string }) {
	const router = useRouter();
	const [published, setPublished] = useState(false);
	const {
		control,
		register,
		handleSubmit,
		setError,
		reset,
		formState: { errors, isSubmitting },
	} = useForm<FeedbackInput>({
		resolver: zodResolver(feedbackSchema),
		defaultValues: { score: 0, comment: "" },
	});

	const publish = handleSubmit(async (input) => {
		setPublished(false);
		try {
			const response = await fetch(`/api/v1/products/${productId}/feedback`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(input),
			});
			if (!response.ok) {
				const error: unknown = await response.json().catch(() => null);
				const message =
					error &&
					typeof error === "object" &&
					"message" in error &&
					typeof error.message === "string"
						? error.message
						: defaultError;
				setError("root.server", { type: String(response.status), message });
				return;
			}

			reset();
			setPublished(true);
			router.refresh();
		} catch {
			setError("root.server", { message: defaultError });
		}
	});

	return (
		<form method="post" noValidate onSubmit={publish} className="space-y-4">
			<fieldset disabled={isSubmitting} className="space-y-5">
				<fieldset
					aria-describedby={errors.score ? "feedback-score-error" : undefined}
				>
					<legend className="mb-2 text-sm font-bold">Nota</legend>
					<Controller
						name="score"
						control={control}
						render={({ field }) => (
							<div className="grid max-w-sm grid-cols-5 gap-2">
								{feedbackScores.map((score) => (
									<label key={score} className="min-w-0">
										<input
											className="peer sr-only"
											type="radio"
											name={field.name}
											value={score}
											checked={field.value === score}
											onChange={() => field.onChange(score)}
											onBlur={field.onBlur}
											ref={score === 1 ? field.ref : undefined}
											aria-label={`${score} de 5`}
											aria-invalid={Boolean(errors.score)}
										/>
										<span className="flex h-12 cursor-pointer items-center justify-center gap-1 rounded-lg border border-input bg-white text-sm font-bold hover:border-primary peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-foreground peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 peer-disabled:cursor-not-allowed peer-disabled:opacity-60">
											<Star aria-hidden="true" size={15} />
											{score}
										</span>
									</label>
								))}
							</div>
						)}
					/>
					{errors.score && (
						<p
							id="feedback-score-error"
							className="mt-2 text-sm text-destructive"
						>
							{errors.score.message}
						</p>
					)}
				</fieldset>

				<div className="space-y-2">
					<label htmlFor="feedback-comment" className="block text-sm font-bold">
						Comentário
					</label>
					<textarea
						{...register("comment")}
						id="feedback-comment"
						rows={4}
						aria-invalid={Boolean(errors.comment)}
						aria-describedby={
							errors.comment
								? "feedback-comment-error"
								: "feedback-comment-limit"
						}
						className="block w-full resize-y rounded-lg border border-input bg-white px-3.5 py-3 text-base outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/25 disabled:opacity-60 aria-invalid:border-destructive"
					/>
					{errors.comment ? (
						<p id="feedback-comment-error" className="text-sm text-destructive">
							{errors.comment.message}
						</p>
					) : (
						<p
							id="feedback-comment-limit"
							className="text-sm text-muted-foreground"
						>
							Até 2.000 caracteres.
						</p>
					)}
				</div>

				{errors.root?.server && (
					<Alert className="block">
						<p>{errors.root.server.message}</p>
						{errors.root.server.type === "401" && (
							<Link
								href="/auth/sign-in"
								className="mt-2 inline-block font-bold underline underline-offset-4"
							>
								Entrar novamente
							</Link>
						)}
					</Alert>
				)}

				<Button
					type="submit"
					disabled={isSubmitting}
					className="w-full sm:w-auto"
				>
					{isSubmitting ? "Publicando…" : "Publicar avaliação"}
				</Button>
			</fieldset>
			<div
				role="status"
				className={published ? "text-sm font-semibold text-primary" : "sr-only"}
			>
				{published && "Avaliação publicada."}
			</div>
		</form>
	);
}
