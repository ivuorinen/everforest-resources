import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { targets, variants } from '../scripts/themes.mjs';
import { copyProject, listFiles, repoDir, run, tempDir } from './helpers.mjs';

/** Config directories that make the installer treat a tool as present. */
const configDirs = [
  '.config/JetBrains/IntelliJIdea2026.1',
  '.config/sublime-text/Packages/User',
  ...fs.readdirSync(path.join(repoDir, 'cli')).map(tool => `.config/${tool}`),
  ...fs.readdirSync(path.join(repoDir, 'terminals')).map(tool => `.config/${tool}`),
  '.config/nvim',
  '.config/zed',
  '.local/share/mc',
  'AppData/Local',
];

/** Creates a home directory in which every supported tool looks installed. */
function createHome(t) {
  const home = tempDir(t);
  for (const dir of configDirs) {
    fs.mkdirSync(path.join(home, dir), { recursive: true });
  }
  return home;
}

/**
 * Runs the real installer against a temporary home. PATH holds only the system
 * directories, so tools on the machine that runs the tests make no difference.
 */
function install(home, args = [], { env = {}, project = repoDir } = {}) {
  return run('bash', [path.join(project, 'install.sh'), ...args], {
    env: { HOME: home, PATH: '/usr/bin:/bin', ...env },
  });
}

const installedVariants = home =>
  variants.filter(variant => listFiles(home).some(file => file.includes(variant)));

/**
 * Creates a stand-in for the command line of VS Code. It keeps the extension it
 * is given, and fails for other arguments than those of a real installation.
 */
function createVsCode(t, exitCode = 0) {
  const dir = tempDir(t);
  const received = path.join(dir, 'received.vsix');
  const script = `#!/bin/sh
[ "$1" = --install-extension ] && [ "$3" = --force ] && cp "$2" "${received}" && exit ${exitCode}
exit 9
`;
  fs.writeFileSync(path.join(dir, 'code'), script, { mode: 0o755 });
  return { received, env: { PATH: `${dir}:/usr/bin:/bin` } };
}

test('installs all variants into a clean home, and can run again', t => {
  const home = createHome(t);
  const first = install(home);
  assert.equal(first.status, 0, first.output);
  assert.deepEqual(installedVariants(home), variants);
  const files = listFiles(home);
  const second = install(home);
  assert.equal(second.status, 0, second.output);
  assert.deepEqual(listFiles(home), files);
});

test('installs every theme the generator writes', t => {
  const home = createHome(t);
  assert.equal(install(home).status, 0);
  const installed = new Set(
    listFiles(home).map(file => fs.readFileSync(path.join(home, file), 'utf8'))
  );
  const missing = targets
    .filter(([, output]) => !output.startsWith('editors/vscode/'))
    .map(([, output]) => output.replace('*', 'light-hard'))
    .filter(file => !installed.has(fs.readFileSync(path.join(repoDir, file), 'utf8')));
  assert.deepEqual(missing, []);
});

for (const [name, args, env] of [
  ['--variant', ['--variant', 'dark-medium'], {}],
  ['EVERFOREST_VARIANT', [], { EVERFOREST_VARIANT: 'light-soft' }],
]) {
  test(`${name} installs only that variant`, t => {
    const home = createHome(t);
    assert.equal(install(home, args, { env }).status, 0);
    assert.deepEqual(installedVariants(home), [args[1] ?? env.EVERFOREST_VARIANT]);
  });
}

test('gives VS Code an extension with every theme of its manifest', t => {
  const home = createHome(t);
  const { received, env } = createVsCode(t);
  const { status, output } = install(home, ['editors', '--variant', 'dark-hard'], { env });
  assert.equal(status, 0, output);
  const extract = name => JSON.parse(run('unzip', ['-p', received, `extension/${name}`]).output);
  const { themes } = extract('package.json').contributes;
  assert.equal(themes.length, variants.length);
  for (const { label, uiTheme, path: file } of themes) {
    const theme = extract(path.normalize(file));
    assert.equal(theme.name, label);
    assert.equal(uiTheme, theme.type === 'dark' ? 'vs-dark' : 'vs');
  }
});

test('reports an extension that VS Code refuses', t => {
  const { env } = createVsCode(t, 1);
  const { status, output } = install(createHome(t), ['editors'], { env });
  assert.equal(status, 1);
  assert.match(output, /VS Code/);
});

test('a dry run does not call VS Code', t => {
  const { received, env } = createVsCode(t);
  const { status, output } = install(createHome(t), ['--dry-run'], { env });
  assert.equal(status, 0, output);
  assert.match(output, /Would install .*code/);
  assert.ok(!fs.existsSync(received));
});

test('leaves a tool alone that is not there', t => {
  const home = tempDir(t);
  const { status, output } = install(home, ['editors']);
  assert.equal(status, 0, output);
  assert.deepEqual(listFiles(home), []);
  assert.match(output, /No supported tool/);
});

test('installs into every JetBrains IDE', t => {
  const home = createHome(t);
  const ides = [
    '.config/JetBrains/PyCharm2026.2',
    'Library/Application Support/JetBrains/GoLand2026.3',
  ];
  for (const ide of ides) {
    fs.mkdirSync(path.join(home, ide), { recursive: true });
  }
  assert.equal(install(home, ['editors']).status, 0);
  for (const ide of [...ides, '.config/JetBrains/IntelliJIdea2026.1']) {
    assert.ok(fs.existsSync(path.join(home, ide, 'colors/everforest-light-soft.icls')), ide);
  }
});

test('a category installs only its own themes', t => {
  const home = createHome(t);
  assert.equal(install(home, ['terminals']).status, 0);
  const files = listFiles(home);
  assert.ok(files.includes('.config/kitty/themes/everforest-dark-hard.conf'));
  assert.ok(!files.some(file => file.includes('starship')));
});

for (const args of [['--variant'], ['--variant', 'dark'], ['--color']]) {
  test(`explains the mistake in "${args.join(' ')}"`, t => {
    const { status, output } = install(createHome(t), args);
    assert.equal(status, 1);
    assert.match(output, /Usage:/);
    assert.doesNotMatch(output, /unbound/);
  });
}

test('a dry run changes nothing', t => {
  const home = createHome(t);
  const { status, output } = install(home, ['--dry-run', '--backup']);
  assert.equal(status, 0, output);
  assert.deepEqual(listFiles(home), []);
});

test('a missing source file fails the run, also when dry', t => {
  const project = copyProject(t);
  fs.rmSync(path.join(project, 'cli/starship/starship-dark-soft.toml'));
  for (const args of [[], ['--dry-run']]) {
    const { status, output } = install(createHome(t), args, { project });
    assert.equal(status, 1);
    assert.match(output, /starship-dark-soft\.toml/);
  }
});

const theme = '.config/starship/themes/everforest-dark-soft.toml';

/** Creates a home that already has a file of the user where a theme goes. */
function homeWithOwnFile(t) {
  const home = createHome(t);
  fs.mkdirSync(path.dirname(path.join(home, theme)), { recursive: true });
  fs.writeFileSync(path.join(home, theme), 'my own file\n');
  return home;
}

const readOwnFile = home => fs.readFileSync(path.join(home, theme), 'utf8');

test("keeps a user's own file and still installs the rest", t => {
  const home = homeWithOwnFile(t);
  const { status, output } = install(home);
  assert.equal(status, 0, output);
  assert.match(output, /--force/);
  assert.equal(readOwnFile(home), 'my own file\n');
  assert.deepEqual(installedVariants(home), variants);
});

test('--force --backup replaces the file and keeps a copy', t => {
  const home = homeWithOwnFile(t);
  assert.equal(install(home, ['--force', '--backup']).status, 0);
  assert.match(readOwnFile(home), /Everforest/);
  const copy = listFiles(home).find(file => file.startsWith('.everforest-backup'));
  assert.equal(fs.readFileSync(path.join(home, copy), 'utf8'), 'my own file\n');
});

test('stops before overwriting when the backup fails', {
  skip: process.getuid?.() === 0 && 'root ignores file permissions',
}, t => {
  const home = homeWithOwnFile(t);
  fs.chmodSync(home, 0o500);
  const { status } = install(home, ['--force', '--backup']);
  fs.chmodSync(home, 0o700);
  assert.equal(status, 1);
  assert.equal(readOwnFile(home), 'my own file\n');
});

test('removes the fish files of earlier versions, which erased all colors', t => {
  const home = createHome(t);
  const dir = path.join(home, '.config/fish/conf.d');
  fs.mkdirSync(dir);
  fs.writeFileSync(
    path.join(dir, 'everforest-dark-hard.fish'),
    '# Everforest dark-hard theme for fish shell\nset -U fish_color_normal #d3c6aa\n'
  );
  fs.writeFileSync(path.join(dir, 'everforest-mine.fish'), 'set -g fish_color_normal red\n');
  assert.equal(install(home).status, 0);
  assert.deepEqual(fs.readdirSync(dir), ['everforest-mine.fish']);
});
