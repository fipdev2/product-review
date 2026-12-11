import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function Input({ className, ...props }: ComponentProps<"input">) {
	return (
		<input
			className={cn(
				"h-12 w-full min-w-0 rounded-lg border border-input bg-white px-3.5 text-base outline-none motion-safe:transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/25 disabled:opacity-60 aria-invalid:border-destructive aria-invalid:focus-visible:ring-destructive/25",
				className,
			)}
			{...props}
		/>
	);
}
