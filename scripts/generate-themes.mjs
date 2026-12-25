#!/usr/bin/env node

/**
 * Writes every theme file from the palette and the templates. An error stops
 * the run with a non-zero exit code, so a missing template or an unknown
 * placeholder cannot leave outdated output behind unnoticed.
 */

import { render, targets, variants, write } from './themes.mjs';

for (const [template, output] of targets) {
  for (const variant of variants) {
    write(output.replace('*', variant), render(template, variant));
  }
}

console.log(`Generated ${targets.length * variants.length} theme files`);
