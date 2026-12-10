/**
 * How the work order check's verdicts show (`../server/work-check.ts`): "Akkoord" in the success
 * tone, "Let op" in the warning tone, "Afwijking" in the danger tone. On the order's card and the
 * assistant's list of recent work orders.
 */
import type { BadgeTone } from "#lib/components/ui/badge/index.ts";
import { m } from "#lib/paraglide/messages.js";

/** A verdict's label and badge tone. */
export function verdictBadge(verdict: "ok" | "attention" | "deviation"): {
	label: string;
	tone: BadgeTone;
} {
	switch (verdict) {
		case "ok":
			return { label: m.orders_check_verdict_ok(), tone: "success" };
		case "attention":
			return { label: m.orders_check_verdict_attention(), tone: "warning" };
		case "deviation":
			return { label: m.orders_check_verdict_deviation(), tone: "danger" };
	}
}
