"use client";

import { Eye, EyeOff } from "lucide-react";
import { type ComponentProps, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type AuthFieldProps = ComponentProps<typeof Input> & {
	id: string;
	label: string;
	error?: string;
	hint?: string;
	password?: boolean;
};

export function AuthField({ id, label, error, hint, password, type = "text", ...inputProps }: AuthFieldProps) {
	const [visible, setVisible] = useState(false);
	const description = [error && `${id}-error`, hint && hint !== error && `${id}-hint`].filter(Boolean).join(" ");

	return (
		<div className="min-w-0 space-y-2">
			<label htmlFor={id} className="block text-sm leading-snug font-bold">
				{label}
			</label>
			<div className="relative">
				<Input
					{...inputProps}
					id={id}
					type={password && !visible ? "password" : type}
					className={password ? "pr-12" : undefined}
					aria-invalid={Boolean(error)}
					aria-describedby={description || undefined}
					required
				/>
				{password && (
					<Button
						variant="ghost"
						className="absolute top-1.5 right-1.5"
						aria-label={`${visible ? "Ocultar" : "Mostrar"} ${label.toLowerCase()}`}
						onClick={() => setVisible((wasVisible) => !wasVisible)}
					>
						<span aria-hidden="true" className="sign-up-password-icon" data-visible={visible}>
							<Eye size={18} />
							<EyeOff size={18} />
						</span>
					</Button>
				)}
			</div>
			{error && (
				<p id={`${id}-error`} className="sign-up-field-note text-destructive">
					{error}
				</p>
			)}
			{hint && hint !== error && (
				<p id={`${id}-hint`} className="sign-up-field-note text-muted-foreground">
					{hint}
				</p>
			)}
		</div>
	);
}
