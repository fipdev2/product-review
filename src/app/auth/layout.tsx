import { MessageSquare } from "lucide-react";
import type { ReactNode } from "react";
import { ReviewCard } from "./review-card";

export default function AuthLayout({ children }: { children: ReactNode }) {
	return (
		<div className="auth-layout">
			<div className="auth-panel">
				<div className="brand">
					<span className="brand-icon">
						<MessageSquare aria-hidden="true" size={19} />
					</span>
					Product Review
				</div>
				<div className="review-intro">
					<p className="review-headline">
						Cada experiência <em>conta.</em>
					</p>
					<p className="review-description">
						Compartilhe suas avaliações de produtos.
					</p>
				</div>
				<ReviewCard />
			</div>
			<main className="auth-content">{children}</main>
		</div>
	);
}
