import type { Metadata } from "next";
import Link from "next/link";
import { SignUpForm } from "./sign-up-form";

export const metadata: Metadata = { title: "Criar conta" };

export default function SignUpPage() {
	return (
		<div className="auth-card">
			<header className="mb-8 space-y-2">
				<h1 className="auth-title">Crie sua conta</h1>
				<p className="auth-lead">Preencha seus dados para começar.</p>
			</header>
			<SignUpForm />
			<p className="mt-5 text-sm text-muted-foreground">
				Já possui uma conta?{" "}
				<Link
					href="/auth/sign-in"
					className="rounded-sm font-bold text-primary underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
				>
					Entrar
				</Link>
			</p>
		</div>
	);
}
