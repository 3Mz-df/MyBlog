import { festivalEffects } from "../config/effectsConfig";
import type { FestivalEffect } from "../types/effectsConfig";

const dayMs = 86_400_000;
const lunarDate = new Intl.DateTimeFormat("en-US-u-ca-chinese", {
	timeZone: "UTC",
	month: "numeric",
	day: "numeric",
});
const supportsLunar = lunarDate.resolvedOptions().calendar === "chinese";

// date is the site's YYYY-MM-DD. Use UTC here only for civil-date arithmetic.
export function getFestivalEffect(date: string): FestivalEffect | undefined {
	const today = Date.parse(`${date}T00:00:00Z`);
	// A festival can be tomorrow (first day) or up to five days ago (last day).
	// If windows overlap, use the one that started most recently.
	for (let offset = 1; offset >= -5; offset--) {
		const candidate = new Date(today + offset * dayMs);
		const lunarParts = lunarDate.formatToParts(candidate);
		const lunarMonth = lunarParts.find(({ type }) => type === "month")?.value;
		const lunarDay = lunarParts.find(({ type }) => type === "day")?.value;
		const festival = festivalEffects.find(({ calendar, month, day }) =>
			calendar === "lunar"
				? supportsLunar &&
					lunarMonth === String(month) &&
					lunarDay === String(day)
				: candidate.getUTCMonth() + 1 === month &&
					candidate.getUTCDate() === day,
		);
		if (festival) return festival;
	}
}
