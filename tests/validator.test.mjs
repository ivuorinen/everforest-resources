import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { copyProject, run } from './helpers.mjs';

const validate = dir => run('node', [path.join(dir, 'scripts/validate.mjs')]);

/** Breaks one file in a copy of the project and expects validation to name it. */
function rejects(name, file, breakFile) {
  test(`rejects ${name}`, t => {
    const dir = copyProject(t);
    breakFile(path.join(dir, file));
    const { status, output } = validate(dir);
    assert.notEqual(status, 0);
    assert.ok(output.includes(file), `expected ${file} in:\n${output}`);
  });
}

test('accepts the project as committed, without warnings', t => {
  const { status, output } = validate(copyProject(t));
  assert.equal(status, 0, output);
  assert.doesNotMatch(output, /warning/i);
});

rejects('a missing variant', 'cli/tmux/everforest.tmux-light-hard.conf', file => fs.rmSync(file));

rejects('a hand-edited output', 'cli/fzf/everforest-dark-soft.sh', file =>
  fs.appendFileSync(file, '# edited\n')
);

rejects('a hex color written into a template', 'cli/btop/template.txt', file =>
  fs.appendFileSync(file, 'theme[title]="#ff0000"\n')
);

rejects('a palette entry that is not a color', 'palettes/everforest.json', file =>
  fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace('#e67e80', 'red'))
);

rejects('hex in a tool that only understands ANSI', 'cli/tig/template.txt', file =>
  fs.appendFileSync(file, 'color date {{aqua}} default\n')
);

rejects('a fenced code block in the documentation', 'docs/CLI.md', file =>
  fs.appendFileSync(file, '```\nls\n```\n')
);
