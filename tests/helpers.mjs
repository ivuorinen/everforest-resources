import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export const repoDir = path.resolve(import.meta.dirname, '..');

const sources = [
  'cli',
  'docs',
  'editors',
  'palettes',
  'scripts',
  'terminals',
  'web',
  'install.sh',
  'AGENTS.md',
  'CHANGELOG.md',
  'CLAUDE.md',
  'CONTRIBUTING.md',
  'LICENSE',
  'Makefile',
  'README.md',
  'THIRD_PARTY.md',
];

/**
 * Creates a temporary directory that is removed after the test. The name has a
 * space in it because the scripts once did nothing, with exit code 0, when
 * their path had to be percent-encoded.
 */
export function tempDir(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'everforest test-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}

/** Copies the project into a temporary directory, so a test can break it. */
export function copyProject(t) {
  const dir = path.join(tempDir(t), 'repo');
  for (const source of sources) {
    fs.cpSync(path.join(repoDir, source), path.join(dir, source), { recursive: true });
  }
  return dir;
}

/** Runs a command and returns its exit status and combined output. */
export function run(command, args, options = {}) {
  const result = spawnSync(command, args, { encoding: 'utf8', ...options });
  return { status: result.status, output: `${result.stdout}${result.stderr}` };
}

/**
 * Creates a git repository from the files in a directory and returns a function
 * that runs git in it. A git hook that runs these tests sets GIT_ variables that
 * point to its own repository, so those are left out.
 */
export function createRepository(dir) {
  const env = Object.fromEntries(
    Object.entries(process.env).filter(([name]) => !name.startsWith('GIT_'))
  );
  const git = (...args) => run('git', args, { cwd: dir, env });
  const identity = ['-c', 'user.name=test', '-c', 'user.email=test@example.invalid'];
  git('init', '--quiet');
  git('add', '--all');
  const { status, output } = git(...identity, 'commit', '--quiet', '--no-gpg-sign', '-m', 'init');
  if (status !== 0) {
    throw new Error(output);
  }
  return git;
}

/** Lists every file below a directory, as paths relative to it. */
export function listFiles(dir) {
  return fs
    .readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter(entry => entry.isFile())
    .map(entry => path.relative(dir, path.join(entry.parentPath, entry.name)))
    .sort();
}
