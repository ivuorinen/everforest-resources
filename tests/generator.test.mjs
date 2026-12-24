import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { copyProject, repoDir, run, tempDir } from './helpers.mjs';

const generate = dir => run('node', [path.join(dir, 'scripts/generate-themes.mjs')]);
const starship = 'cli/starship/template.txt';

test('restores a deleted theme file', t => {
  const dir = copyProject(t);
  const file = path.join(dir, 'cli/starship/starship-light-soft.toml');
  const before = fs.readFileSync(file, 'utf8');
  fs.rmSync(file);
  assert.equal(generate(dir).status, 0);
  assert.equal(fs.readFileSync(file, 'utf8'), before);
});

test('runs when started through a symlink', t => {
  const dir = copyProject(t);
  const file = path.join(dir, 'cli/starship/starship-light-soft.toml');
  fs.rmSync(file);
  fs.symlinkSync(dir, `${dir}-link`);
  assert.equal(generate(`${dir}-link`).status, 0);
  assert.ok(fs.existsSync(file));
});

test('fails when a template is missing', t => {
  const dir = copyProject(t);
  fs.rmSync(path.join(dir, starship));
  const { status, output } = generate(dir);
  assert.notEqual(status, 0);
  assert.match(output, /cli\/starship\/template\.txt/);
});

test('fails when a template uses an unknown placeholder', t => {
  const dir = copyProject(t);
  fs.appendFileSync(path.join(dir, starship), '# {{no_such_color}}\n');
  const { status, output } = generate(dir);
  assert.notEqual(status, 0);
  assert.match(output, /cli\/starship\/template\.txt.*no_such_color/);
});

test('fails when a template has a malformed placeholder', t => {
  const dir = copyProject(t);
  fs.appendFileSync(path.join(dir, starship), '# {{ red }}\n');
  assert.notEqual(generate(dir).status, 0);
});

test('fails when the palette lacks a color', t => {
  const dir = copyProject(t);
  const file = path.join(dir, 'palettes/everforest.json');
  const palette = fs.readFileSync(file, 'utf8');
  fs.writeFileSync(file, palette.replaceAll('"orange"', '"orangee"'));
  const { status, output } = generate(dir);
  assert.notEqual(status, 0);
  assert.match(output, /orange/);
});

test('light themes use the light accents', t => {
  const dir = copyProject(t);
  assert.equal(generate(dir).status, 0);
  const css = name => fs.readFileSync(path.join(dir, `web/css/everforest-${name}.css`), 'utf8');
  assert.match(css('dark-medium'), /--everforest-red: #e67e80;/);
  assert.match(css('light-medium'), /--everforest-red: #f85552;/);
});

const dircolors = run('dircolors', ['--version']).status === 0;
test('LS_COLORS matches what GNU dircolors makes of the same database', {
  skip: !dircolors && 'dircolors is not installed',
}, t => {
  const dir = copyProject(t);
  assert.equal(generate(dir).status, 0);
  const tool = path.join(dir, 'cli/ls_colors');
  const value = text =>
    text
      .match(/LS_COLORS=(['"])(.*?):?\1/)[2]
      .split(':')
      .sort();
  const expected = run('dircolors', ['-b', path.join(tool, 'dircolors-dark-hard')]).output;
  const actual = fs.readFileSync(path.join(tool, 'everforest-dark-hard.sh'), 'utf8');
  assert.deepEqual(value(actual), value(expected));
});

for (const [version, color] of [
  ['jq-1.6', '0;34'],
  ['jq-1.7.1', '0;34'],
  ['jq-1.7.1-dirty', '0;34'],
  ['jq-1.8.0', '38;2;127;187;179'],
  ['jq-1.10.1', '38;2;127;187;179'],
]) {
  test(`${version} gets object keys in ${color}`, t => {
    const bin = tempDir(t);
    fs.writeFileSync(path.join(bin, 'jq'), `#!/bin/sh\necho ${version}\n`, { mode: 0o755 });
    const script = '. "$0"; echo "$JQ_COLORS"';
    const file = path.join(repoDir, 'cli/jq/jq-colors-dark-hard.sh');
    const { output } = run('sh', ['-c', script, file], {
      env: { PATH: `${bin}:/usr/bin:/bin` },
    });
    assert.equal(output.trim().split(':').at(-1), color);
  });
}
