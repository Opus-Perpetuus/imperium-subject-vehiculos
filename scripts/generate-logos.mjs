#!/usr/bin/env node
// Genera los logos Coronium de ESTA app desde los glifos del monorepo (sin redibujar).
// Fuente: scripts/logos/coronium-logo-glyphs.json (copia de
// imperium-SIC-ayuntamiento-zapotlanejo@dev-yael modular/kit/src/icons/coronium-logo-glyphs.json).
// Salida: assets/logo/{slug}.svg, {slug}-con-contenedor.svg, y PNG 512/192/64 de cada una.
// Uso: node scripts/generate-logos.mjs [--check]   (--check falla si hay diferencias)
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const manifest = JSON.parse(readFileSync(join(root, 'manifest.json'), 'utf8'));
const slug = String(manifest.technicalId).replace(/^subject-/, '');
const glyphs = JSON.parse(readFileSync(join(root, 'scripts/logos/coronium-logo-glyphs.json'), 'utf8'));
const out_dir = join(root, 'assets/logo');
const PRIMARY = '#7d9cf8', PRIMARY_ALT = '#54c4db'; // tokens --imperium-primary / -alt (tema oscuro)

export function logo_svg(variant) {
	const table = variant === 'con-contenedor' ? glyphs.con_contenedor : glyphs.sin_contenedor;
	const inner = table[slug];
	if (!inner) throw new Error(`sin glifo Coronium para ${slug} (${variant})`);
	const id = `coronium-logo-grad-${slug}`;
	return (
		`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" role="img" aria-label="${manifest.name}" data-app="${slug}" data-variant="${variant}">` +
		`<defs><linearGradient id="${id}" x1="32" y1="4" x2="32" y2="60" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${PRIMARY}"/><stop offset="0.45" stop-color="color-mix(in srgb, ${PRIMARY} 55%, ${PRIMARY_ALT})"/><stop offset="1" stop-color="${PRIMARY_ALT}"/></linearGradient></defs>` +
		`<g fill="url(#${id})" fill-rule="evenodd">${inner}</g></svg>\n`
	);
}

export function files() {
	return { [`${slug}.svg`]: logo_svg('sin-contenedor'), [`${slug}-con-contenedor.svg`]: logo_svg('con-contenedor') };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
	const check = process.argv.includes('--check');
	let bad = 0;
	mkdirSync(out_dir, { recursive: true });
	for (const [name, svg] of Object.entries(files())) {
		const p = join(out_dir, name);
		if (check) { if (!existsSync(p) || readFileSync(p, 'utf8') !== svg) { console.error('desactualizado:', name); bad++; } continue; }
		writeFileSync(p, svg);
		for (const px of [512, 192, 64]) {
			const r = spawnSync('rsvg-convert', ['-w', String(px), '-h', String(px), '-o', p.replace(/\.svg$/, `-${px}.png`), p]);
			if (r.status !== 0) console.error('PNG omitido (falta rsvg-convert):', name, px);
		}
		console.log('ok', name);
	}
	if (bad) process.exit(1);
}
