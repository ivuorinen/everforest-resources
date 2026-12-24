#!/usr/bin/env node

/**
 * Checks the rules of AGENTS.md that can be read from the files: the palette
 * holds only colors, every variant exists and is up to date, templates take
 * their colors from the palette, and the documentation has no fenced blocks.
 * It does not check that a tool accepts its theme; verify.sh does that.
 */

import fs from 'node:fs';
import path from 'node:path';
import { ansiOnlyTools, exists, read, render, targets, variants } from './themes.mjs';

const hexColor = /#[0-9a-f]{6}\b/i;
const errors = [];

const palette = JSON.parse(read('palettes/everforest.json'));
for (const mode of ['dark', 'light']) {
  const sections = {
    ...palette.variants[mode],
    accents: palette.accents[mode],
    grays: palette.grays[mode],
  };
  for (const [section, colors] of Object.entries(sections)) {
    for (const [name, color] of Object.entries(colors)) {
      if (!/^#[0-9a-f]{6}$/.test(color)) {
        errors.push(
          `palettes/everforest.json: ${mode} ${section} ${name} is not a color: ${color}`
        );
      }
    }
  }
}

for (const [template, output] of targets) {
  if (hexColor.test(read(template))) {
    errors.push(`${template}: contains a hex color; use a placeholder`);
  }
  for (const variant of variants) {
    const file = output.replace('*', variant);
    const expected = render(template, variant);
    if (!exists(file)) {
      errors.push(`${file}: missing; run npm run generate`);
    } else if (read(file) !== expected) {
      errors.push(`${file}: differs from its template; run npm run generate`);
    }
    if (ansiOnlyTools.includes(template.split('/')[1]) && hexColor.test(expected)) {
      errors.push(`${template}: this tool does not support hex colors`);
    }
  }
}

const root = path.resolve(import.meta.dirname, '..');
for (const file of fs.globSync(['*.md', '{cli,docs,editors,terminals,web}/**/*.md'], {
  cwd: root,
  exclude: ['docs/audit/**'],
})) {
  if (/^\s*```/m.test(read(file))) {
    errors.push(`${file}: contains a fenced code block; indent it instead`);
  }
}

if (errors.length > 0) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`Validated ${targets.length * variants.length} theme files`);
