import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function Alert({ className, ...props }: ComponentProps<"div">) {
	return (
		<div
			role="alert"
			className={cn(
				"flex items-start gap-3 rounded-lg border border-destructive/25 bg-destructive/5 px-3.5 py-3 text-sm text-destructive",
				className,
			)}
			{...props}
		/>
	);
}
