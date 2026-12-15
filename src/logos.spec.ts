import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
// @ts-ignore módulo .mjs sin tipos
import { files } from '../scripts/generate-logos.mjs';

describe('logos Coronium', () => {
	const dir = join(import.meta.dir, '..', 'assets/logo');
	for (const [name, svg] of Object.entries(files() as Record<string, string>)) {
		test(`${name} coincide con el generador`, () => {
			expect(readFileSync(join(dir, name), 'utf8')).toBe(svg);
			expect(svg).toContain('<path');
		});
	}
});
