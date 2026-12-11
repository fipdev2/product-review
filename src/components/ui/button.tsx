import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
	"inline-flex items-center justify-center gap-2 rounded-lg outline-none motion-safe:transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60",
	{
		variants: {
			variant: {
				default: "h-12 bg-primary px-5 text-base font-bold text-primary-foreground hover:bg-primary/90",
				ghost: "size-9 text-sm font-semibold text-muted-foreground hover:bg-muted hover:text-foreground",
			},
		},
		defaultVariants: { variant: "default" },
	},
);

type ButtonProps = ComponentProps<"button"> & VariantProps<typeof buttonVariants>;

export function Button({ className, variant, type = "button", ...props }: ButtonProps) {
	return <button type={type} className={cn(buttonVariants({ variant }), className)} {...props} />;
}
