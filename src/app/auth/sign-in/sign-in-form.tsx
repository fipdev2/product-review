"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CircleAlert } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { type SignInInput, signInSchema } from "@/lib/sign-in";
import { AuthField } from "../auth-field";
import styles from "./sign-in-form.module.css";

const defaultError = "Não foi possível entrar. Tente novamente.";

export function SignInForm() {
	const [apiError, setApiError] = useState("");
	const [requestPending, setRequestPending] = useState(false);
	const {
		register,
		handleSubmit,
		formState: { errors, isSubmitting },
	} = useForm<SignInInput>({
		resolver: zodResolver(signInSchema),
		defaultValues: { email: "", password: "" },
	});
	const alertMessage =
		apiError ||
		(errors.email || errors.password ? "Revise os campos destacados." : "");
	const submitLabel = requestPending ? "Entrando…" : "Entrar";

	async function submit(credentials: SignInInput) {
		setApiError("");
		setRequestPending(true);

		try {
			const response = await fetch("/api/v1/sign-in", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(credentials),
			});
			switch (response.status) {
				case 200:
					window.location.replace("/");
					return;
				case 400:
					setApiError("Revise os dados de acesso.");
					break;
				case 401:
					setApiError("E-mail ou senha inválidos.");
					break;
				default:
					setApiError(defaultError);
			}
		} catch {
			setApiError(defaultError);
		}

		setRequestPending(false);
	}

	return (
		<form
			method="post"
			noValidate
			className="space-y-5"
			onSubmit={handleSubmit(submit)}
			onChange={() => setApiError("")}
		>
			{alertMessage && (
				<Alert className={styles.alert}>
					<CircleAlert
						aria-hidden="true"
						className="mt-0.5 shrink-0"
						size={17}
					/>
					<p className="min-w-0">{alertMessage}</p>
				</Alert>
			)}
			<AuthField
				id="email"
				label="E-mail"
				type="email"
				autoComplete="username"
				autoCapitalize="none"
				error={errors.email?.message}
				{...register("email")}
			/>
			<AuthField
				id="password"
				label="Senha"
				password
				autoComplete="current-password"
				error={errors.password?.message}
				{...register("password")}
			/>
			<div>
				<Button
					type="submit"
					className={`w-full ${styles.submit}`}
					disabled={isSubmitting || requestPending}
					aria-busy={requestPending}
				>
					{submitLabel}
				</Button>
				<span className="sr-only" role="status">
					{requestPending ? submitLabel : null}
				</span>
			</div>
			<p className="text-sm text-muted-foreground">
				Ainda não tem conta?{" "}
				<Link
					href="/auth/sign-up"
					className="font-bold text-primary underline underline-offset-4"
				>
					Criar conta
				</Link>
			</p>
		</form>
	);
}
