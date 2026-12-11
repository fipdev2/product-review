"use client";

import { MessageSquare, Star } from "lucide-react";
import { usePathname } from "next/navigation";
import styles from "./review-card.module.css";

export function ReviewCard() {
	const pathname = usePathname();

	return (
		<div aria-hidden="true" className={styles.card} key={pathname}>
			<div className={styles.heading}>
				<span>Avaliação de produto</span>
				<MessageSquare size={18} strokeWidth={1.6} />
			</div>
			<div className={styles.scale}>
				{[1, 2, 3, 4, 5].map((rating) => (
					<div className={styles.rating} key={rating}>
						<Star
							fill={rating < 5 ? "currentColor" : "none"}
							strokeWidth={1.5}
						/>
						<span>{rating}</span>
					</div>
				))}
			</div>
		</div>
	);
}
