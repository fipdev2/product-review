import type { Metadata } from "next";
import { SignInForm } from "./sign-in-form";

export const metadata: Metadata = { title: "Entrar" };

export default function SignInPage() {
	return (
		<div className="auth-card">
			<h1 className="auth-title mb-8">Entre na sua conta</h1>
			<SignInForm />
		</div>
	);
}
