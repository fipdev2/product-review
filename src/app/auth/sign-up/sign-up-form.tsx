"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { QueryClient, QueryClientProvider, useMutation } from "@tanstack/react-query";
import { Check, CircleAlert, LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { type SignUpInput, signUpSchema } from "@/lib/sign-up";
import { AuthField as Field } from "../auth-field";

const defaultErrorMessage = "Não foi possível criar sua conta. Tente novamente.";

async function createAccount(input: SignUpInput) {
	const response = await fetch("/api/v1/sign-up", {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(input),
	});

	if (response.status !== 201) {
		const error: unknown = await response.json().catch(() => null);
		if (error && typeof error === "object" && "message" in error && typeof error.message === "string") {
			throw new Error(error.message);
		}
		throw new Error(defaultErrorMessage);
	}
}

export function SignUpForm() {
	const [queryClient] = useState(() => new QueryClient());

	return (
		<QueryClientProvider client={queryClient}>
			<AccountForm />
		</QueryClientProvider>
	);
}

function AccountForm() {
	const router = useRouter();
	const [apiError, setApiError] = useState("");
	const [created, setCreated] = useState(false);
	const {
		register,
		handleSubmit,
		reset,
		formState: { errors, isSubmitting },
	} = useForm<SignUpInput>({
		resolver: zodResolver(signUpSchema),
		defaultValues: { firstName: "", lastName: "", email: "", password: "", passwordConfirmation: "" },
	});
	const { mutateAsync, reset: resetMutation } = useMutation({
		mutationFn: createAccount,
		gcTime: 0,
		retry: false,
	});

	const alertMessage = apiError || (Object.keys(errors).length > 0 ? "Revise os campos destacados." : "");
	const waiting = isSubmitting || created;
	const submitStatus = created ? "Conta criada" : isSubmitting ? "Criando conta…" : "";

	async function submit(data: SignUpInput) {
		setApiError("");

		try {
			await mutateAsync(data);
		} catch (error) {
			setApiError(error instanceof Error && !(error instanceof TypeError) ? error.message : defaultErrorMessage);
			return;
		} finally {
			resetMutation();
		}

		setCreated(true);
		reset();
		router.replace("/auth/sign-up/success");
	}

	return (
		<form
			method="post"
			noValidate
			className="sign-up-form space-y-5"
			onSubmit={handleSubmit(submit)}
			onChange={() => setApiError("")}
		>
			{alertMessage && (
				<Alert key={alertMessage} className="sign-up-alert">
					<CircleAlert aria-hidden="true" className="mt-0.5 shrink-0" size={17} />
					<p className="min-w-0">{alertMessage}</p>
				</Alert>
			)}
			<div className="grid grid-cols-1 gap-5 min-[440px]:grid-cols-2 min-[440px]:gap-4">
				<Field
					id="first-name"
					label="Primeiro nome"
					autoComplete="given-name"
					error={errors.firstName?.message}
					{...register("firstName")}
				/>
				<Field
					id="last-name"
					label="Sobrenome"
					autoComplete="family-name"
					error={errors.lastName?.message}
					{...register("lastName")}
				/>
			</div>
			<Field
				id="email"
				label="E-mail"
				type="email"
				autoComplete="email"
				autoCapitalize="none"
				placeholder="voce@exemplo.com"
				error={errors.email?.message}
				{...register("email")}
			/>
			<Field
				id="password"
				label="Senha"
				password
				autoComplete="new-password"
				hint="Use pelo menos 8 caracteres."
				error={errors.password?.message}
				{...register("password")}
			/>
			<Field
				id="password-confirmation"
				label="Confirmação de senha"
				password
				autoComplete="new-password"
				error={errors.passwordConfirmation?.message}
				{...register("passwordConfirmation")}
			/>
			<p className="sr-only" role="status">
				{submitStatus}
			</p>
			<Button
				type="submit"
				className="sign-up-submit mt-2 w-full disabled:cursor-wait disabled:opacity-100 data-[created=true]:bg-emerald-800"
				data-created={created}
				disabled={waiting}
			>
				<span key={submitStatus} className="sign-up-submit-content">
					{created ? (
						<Check aria-hidden="true" size={17} />
					) : isSubmitting ? (
						<LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" size={17} />
					) : null}
					{submitStatus || "Criar conta"}
				</span>
			</Button>
		</form>
	);
}
