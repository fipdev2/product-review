import { CircleCheck } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Conta criada" };

export default function SignUpSuccessPage() {
	return (
		<div className="auth-card space-y-4">
			<span className="sign-up-confirmation mb-6 grid size-14 place-items-center rounded-lg bg-emerald-100 text-emerald-800">
				<CircleCheck aria-hidden="true" className="sign-up-confirmation-icon" size={30} />
			</span>
			<h1 className="auth-title">Conta criada com sucesso!</h1>
			<p className="auth-lead">Seu cadastro no Product Review foi concluído.</p>
		</div>
	);
}
