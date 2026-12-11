import { MessageSquare } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { getCurrentAccount } from "@/server/session";

export default async function PlatformLayout({ children }: { children: ReactNode }) {
	const account = await getCurrentAccount();

	return (
		<>
			<header className="border-b border-input/40 bg-white">
				<div className="mx-auto flex min-h-[72px] max-w-6xl items-center justify-between gap-3 px-5 py-3 sm:px-8">
					<Link
						href="/"
						className="brand shrink-0 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
					>
						<span className="brand-icon">
							<MessageSquare aria-hidden="true" size={19} />
						</span>
						<span className="text-sm sm:text-lg">Product Review</span>
					</Link>
					{account ? (
						<div className="flex min-w-0 items-center gap-2.5 text-right">
							<div className="min-w-0 wrap-anywhere">
								<p className="text-sm leading-snug font-bold">
									{account.firstName} {account.lastName}
								</p>
								<p className="text-xs leading-snug text-muted-foreground">{account.email}</p>
							</div>
							<span
								aria-hidden="true"
								className="grid size-9 shrink-0 place-items-center rounded-full bg-primary font-bold text-white uppercase sm:size-10"
							>
								{[Array.from(account.firstName)[0], Array.from(account.lastName)[0]].join("")}
							</span>
						</div>
					) : (
						<Link
							href="/auth/sign-in"
							className="inline-flex min-h-10 shrink-0 items-center rounded-lg bg-primary px-4 text-sm font-bold text-white outline-none hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
						>
							Entrar
						</Link>
					)}
				</div>
			</header>
			<main id="main-content">{children}</main>
		</>
	);
}
