import type { FestivalEffect } from "@/types/effectsConfig";
import { getFestivalEffect } from "@/utils/festival-effects";

const particleCount = 12;

function renderFestival(layer: HTMLElement, festival?: FestivalEffect): void {
	layer.replaceChildren();
	if (!festival) return;

	const particles = document.createDocumentFragment();
	for (let index = 0; index < particleCount; index++) {
		const particle = document.createElement("span");
		const duration = 12 + Math.random() * 8;
		const side = index % 2 === 0 ? 6 : 74;
		particle.className = "ink-festival-particle";
		particle.textContent = festival.symbols[index % festival.symbols.length];
		particle.style.setProperty("--fall-x", `${side + Math.random() * 20}%`);
		particle.style.setProperty("--fall-drift", `${Math.random() * 3 - 1.5}rem`);
		particle.style.setProperty(
			"--fall-size",
			`${0.9 + Math.random() * 0.55}rem`,
		);
		particle.style.setProperty("--fall-duration", `${duration}s`);
		particle.style.setProperty(
			"--fall-delay",
			`${(-index * duration) / particleCount}s`,
		);
		particles.append(particle);
	}
	layer.append(particles);
}

class InkHeroDetails extends HTMLElement {
	private cleanup?: () => void;

	connectedCallback(): void {
		const hero = this.parentElement;
		const clock = this.querySelector("time");
		const layer = this.querySelector<HTMLElement>(".ink-festival");
		if (!hero || !clock || !layer || this.cleanup) return;

		const formatter = new Intl.DateTimeFormat("en-GB", {
			timeZone: this.dataset.timezone ?? "UTC",
			year: "numeric",
			month: "2-digit",
			day: "2-digit",
			hour: "2-digit",
			minute: "2-digit",
			second: "2-digit",
			hourCycle: "h23",
		});
		const motion = matchMedia("(prefers-reduced-motion: reduce)");
		const events = new AbortController();
		let visible = false;
		let timer = 0;
		let currentDate = "";
		let currentFestival: FestivalEffect | undefined;

		const updateFestivalLayer = () =>
			renderFestival(layer, motion.matches ? undefined : currentFestival);

		const tick = () => {
			const now = new Date();
			const { year, month, day, hour, minute, second } = Object.fromEntries(
				formatter.formatToParts(now).map(({ type, value }) => [type, value]),
			);
			clock.textContent = `${year}.${month}.${day}  /  ${hour}:${minute}:${second}`;
			clock.dateTime = now.toISOString();
			clock.hidden = false;

			const siteDate = `${year}-${month}-${day}`;
			if (siteDate !== currentDate) {
				currentDate = siteDate;
				const festival = getFestivalEffect(siteDate);
				if (festival !== currentFestival) {
					currentFestival = festival;
					updateFestivalLayer();
				}
			}
			timer = window.setTimeout(tick, 1000 - (Date.now() % 1000));
		};

		const sync = () => {
			window.clearTimeout(timer);
			const active = visible && !document.hidden;
			this.toggleAttribute("data-paused", !active);
			if (active) tick();
		};
		// The hero stays mounted when Swup changes pages; observe its visibility.
		const observer = new IntersectionObserver(([entry]) => {
			visible = entry.isIntersecting;
			sync();
		});
		observer.observe(hero);
		document.addEventListener("visibilitychange", sync, {
			signal: events.signal,
		});
		motion.addEventListener("change", updateFestivalLayer, {
			signal: events.signal,
		});
		this.cleanup = () => {
			observer.disconnect();
			events.abort();
			window.clearTimeout(timer);
			this.setAttribute("data-paused", "");
			layer.replaceChildren();
		};
	}

	disconnectedCallback(): void {
		this.cleanup?.();
		this.cleanup = undefined;
	}
}

if (!customElements.get("ink-hero-details")) {
	customElements.define("ink-hero-details", InkHeroDetails);
}
