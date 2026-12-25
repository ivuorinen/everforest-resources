import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { copyProject, createRepository, repoDir, run, tempDir } from './helpers.mjs';

const hook = path.join(repoDir, '.husky/pre-commit');
const theme = 'cli/bat/everforest-dark-hard.tmTheme';

/**
 * Creates a git repository with one committed theme, and an npm that always
 * succeeds, so that only the hook itself decides about the commit.
 */
function createHookRepository(t) {
  const dir = tempDir(t);
  const bin = tempDir(t);
  fs.writeFileSync(path.join(bin, 'npm'), '#!/bin/sh\n', { mode: 0o755 });
  const writeFile = (file, text) => {
    fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
    fs.writeFileSync(path.join(dir, file), text);
  };
  writeFile(theme, 'old');
  const git = createRepository(dir);
  const env = { HOME: dir, PATH: `${bin}:${process.env.PATH}` };
  return { git, writeFile, runHook: () => run('sh', [hook], { cwd: dir, env }) };
}

test('the pre-commit hook stages nothing', t => {
  const { git, writeFile, runHook } = createHookRepository(t);
  writeFile('notes-private.txt', 'private');
  writeFile(theme, 'new');
  git('add', theme);
  const { status, output } = runHook();
  assert.equal(status, 0, output);
  assert.equal(git('diff', '--cached', '--name-only').output.trim(), theme);
});

for (const [state, file] of [
  ['modified', theme],
  ['new', 'cli/new/everforest-light-soft.conf'],
]) {
  test(`the pre-commit hook rejects a ${state} theme file that is not staged`, t => {
    const { writeFile, runHook } = createHookRepository(t);
    writeFile(file, 'new');
    const { status, output } = runHook();
    assert.equal(status, 1);
    assert.ok(output.includes(file), output);
  });
}

test('every documented npm script and make target exists', () => {
  const read = file => fs.readFileSync(path.join(repoDir, file), 'utf8');
  const { scripts } = JSON.parse(read('package.json'));
  const targets = [...read('Makefile').matchAll(/^([a-z][a-z-]*):/gm)].map(match => match[1]);
  const files = ['AGENTS.md', 'CLAUDE.md', 'CONTRIBUTING.md', 'README.md', 'Makefile'];
  files.push(...fs.globSync(['docs/*.md', '.github/workflows/*.yml'], { cwd: repoDir }));
  const unknown = [];
  for (const file of files) {
    for (const [text, name] of read(file).matchAll(/\bnpm run ([a-z][a-z0-9:-]*)/g)) {
      if (!(name in scripts)) {
        unknown.push(`${file}: ${text}`);
      }
    }
    // Commands stand in an indented block, a code span or a workflow step.
    for (const [, name] of read(file).matchAll(/(?:^ {4}|`|run: )make ([a-z][a-z-]*)/gm)) {
      if (!targets.includes(name)) {
        unknown.push(`${file}: make ${name}`);
      }
    }
  }
  assert.deepEqual(unknown, []);
});

test('make deletes no files outside the project outputs', t => {
  const project = copyProject(t);
  const keep = ['.git/refs/heads/feat/theme-dark-fix', 'my-dark-notes.txt', 'package-lock.json'];
  for (const file of keep) {
    fs.mkdirSync(path.dirname(path.join(project, file)), { recursive: true });
    fs.writeFileSync(path.join(project, file), '');
  }
  for (const target of ['clean', 'clean-node']) {
    run('make', [target], { cwd: project, env: { PATH: '/usr/bin:/bin' } });
  }
  assert.deepEqual(
    keep.filter(file => !fs.existsSync(path.join(project, file))),
    []
  );
});

test('every release archive holds the licences, and the web demo finds its files', t => {
  const dist = tempDir(t);
  const project = copyProject(t);
  createRepository(project);
  const { status, output } = run('bash', [path.join(project, 'scripts/archive.sh'), dist]);
  assert.equal(status, 0, output);
  const names = ['cli', 'complete', 'editors', 'terminals', 'web'];
  assert.deepEqual(
    fs.readdirSync(dist).sort(),
    [...names.map(name => `everforest-${name}.tar.gz`), 'checksums.txt'].sort()
  );
  for (const name of names) {
    const archive = path.join(dist, `everforest-${name}.tar.gz`);
    assert.equal(run('tar', ['-xzf', archive, '-C', dist]).status, 0);
    const files = fs.readdirSync(path.join(dist, `everforest-${name}`));
    assert.ok(files.includes('LICENSE') && files.includes('THIRD_PARTY.md'), name);
  }
  for (const name of ['web', 'complete']) {
    const demo = path.join(dist, `everforest-${name}/docs/examples/web-demo.html`);
    const [, css] = fs.readFileSync(demo, 'utf8').match(/<link rel="stylesheet" href="([^"]+)"/);
    assert.ok(fs.existsSync(path.resolve(path.dirname(demo), css)), css);
  }
});
