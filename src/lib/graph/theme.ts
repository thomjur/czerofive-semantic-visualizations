export type Rgb = [number, number, number];

const cache = new Map<string, Rgb>();

/**
 * Liest eine @theme-Farbvariable als RGB-Tripel aus.
 *
 * Cytoscape rendert auf <canvas> — dort funktionieren keine CSS-Variablen.
 * getComputedStyle löst var() auf, liefert die Farbe aber je nach Farbraum als
 * "rgb(...)", "oklch(...)" oder "oklab(...)" zurück – daher parsen wir selbst.
 *
 * Gibt null zurück, wenn die Variable (noch) nicht definiert ist — z. B. wenn das
 * Modul vor dem Laden des CSS ausgewertet wird. Misserfolge werden nicht gecacht,
 * erfolgreiche Reads schon.
 */
export function readThemeColor(name: string): Rgb | null {
	const cached = cache.get(name);
	if (cached) return cached;

	if (typeof document === 'undefined') return null;

	// erst prüfen, ob die Variable überhaupt definiert ist (sonst wäre ein Misserfolg nicht erkennbar)
	const defined = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
	if (!defined) return null;

	const el = document.createElement('div');
	el.style.color = `var(${name})`;
	document.body.appendChild(el);
	const computed = getComputedStyle(el).color;
	el.remove();

	const rgb = parseCssColor(computed);
	if (rgb) cache.set(name, rgb);
	return rgb;
}

export function rgbToHex([r, g, b]: Rgb): string {
	return `#${[r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
}

/** Parst die gängigen CSS-Farbsyntaxen, die getComputedStyle liefern kann. */
function parseCssColor(input: string): Rgb | null {
	const s = input.trim().toLowerCase();

	let m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/.exec(s);
	if (m) {
		let hex = m[1];
		if (hex.length === 3)
			hex = hex
				.split('')
				.map((c) => c + c)
				.join('');
		const n = Number.parseInt(hex, 16);
		return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
	}

	m = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/.exec(s);
	if (m) return [Number(m[1]), Number(m[2]), Number(m[3])].map(Math.round) as Rgb;

	m = /^color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)/.exec(s);
	if (m) return [Number(m[1]) * 255, Number(m[2]) * 255, Number(m[3]) * 255].map(Math.round) as Rgb;

	m = /^oklch\(\s*([\d.]+)%?\s+([\d.]+)\s+(-?[\d.]+)/.exec(s);
	if (m) {
		const L =
			m[1].endsWith?.('%') || (s.includes('oklch(') && /^oklch\(\s*[\d.]+%/.test(s))
				? Number(m[1]) / 100
				: Number(m[1]);
		const C = Number(m[2]);
		const H = (Number(m[3]) * Math.PI) / 180;
		return oklabToSrgb(L, C * Math.cos(H), C * Math.sin(H));
	}

	m = /^oklab\(\s*([\d.]+)%?\s+(-?[\d.]+)\s+(-?[\d.]+)/.exec(s);
	if (m) {
		const L = /^oklab\(\s*[\d.]+%/.test(s) ? Number(m[1]) / 100 : Number(m[1]);
		return oklabToSrgb(L, Number(m[2]), Number(m[3]));
	}

	return null;
}

/** oklab → sRGB (matrizen aus CSS Color 4), inkl. Gammakorrektur und Clamping. */
function oklabToSrgb(L: number, a: number, b: number): Rgb {
	const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
	const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
	const s_ = L - 0.0894841775 * a - 1.291485548 * b;
	const l = l_ ** 3;
	const m = m_ ** 3;
	const s = s_ ** 3;
	const lin = [
		+4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
		-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
		-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s
	];
	const gamma = (c: number): number => {
		const clamped = Math.min(1, Math.max(0, c));
		return clamped <= 0.0031308 ? 12.92 * clamped : 1.055 * clamped ** (1 / 2.4) - 0.055;
	};
	return lin.map((c) => Math.round(gamma(c) * 255)) as Rgb;
}
