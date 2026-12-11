"use client";

import { ImageOff } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";

type ProductImageProps = {
	src: string;
	alt: string;
	className?: string;
	loading?: "eager" | "lazy";
};

export function ProductImage({
	src,
	alt,
	className,
	loading = "lazy",
}: ProductImageProps) {
	const [failedSrc, setFailedSrc] = useState<string | null>(null);

	return (
		<div
			className={cn(
				"relative grid aspect-[4/3] place-items-center overflow-hidden bg-muted",
				className,
			)}
		>
			{failedSrc === src ? (
				<div className="grid justify-items-center gap-2 px-3 text-center text-sm text-muted-foreground">
					<ImageOff aria-hidden="true" size={24} strokeWidth={1.5} />
					<span>Imagem indisponível</span>
				</div>
			) : (
				<Image
					alt={alt}
					className="object-contain"
					fill
					loading={loading}
					onError={() => setFailedSrc(src)}
					referrerPolicy="no-referrer"
					src={src}
					unoptimized
				/>
			)}
		</div>
	);
}
