/**
 * The palette, the list of theme files and the template renderer, shared by
 * the generator and the validator so that both agree on what should exist.
 */

import fs from 'node:fs';
import path from 'node:path';

const rootDir = path.resolve(import.meta.dirname, '..');

export const variants = [
  'dark-hard',
  'dark-medium',
  'dark-soft',
  'light-hard',
  'light-medium',
  'light-soft',
];

/** Every template with the file it produces; `*` stands for the variant. */
export const targets = [
  ['cli/atuin/template.txt', 'cli/atuin/everforest-*.toml'],
  ['editors/sublime/template.tmTheme', 'cli/bat/everforest-*.tmTheme'],
  ['cli/bottom/template.txt', 'cli/bottom/bottom-*.toml'],
  ['cli/btop/template.txt', 'cli/btop/everforest-*.theme'],
  ['cli/delta/template.txt', 'cli/delta/gitconfig-*.delta'],
  ['cli/eza/template.fish', 'cli/eza/everforest-*.fish'],
  ['cli/eza/template.txt', 'cli/eza/everforest-*.sh'],
  ['cli/fish/template.txt', 'cli/fish/everforest-*.theme'],
  ['cli/fzf/template.fish', 'cli/fzf/everforest-*.fish'],
  ['cli/fzf/template.txt', 'cli/fzf/everforest-*.sh'],
  ['cli/gitui/template.txt', 'cli/gitui/theme-*.ron'],
  ['cli/glances/template.txt', 'cli/glances/glances-*.conf'],
  ['cli/htop/template.txt', 'cli/htop/htoprc-*'],
  ['cli/jq/template.txt', 'cli/jq/jq-colors-*.sh'],
  ['cli/lazygit/template.txt', 'cli/lazygit/config-*.yml'],
  ['cli/less/template.txt', 'cli/less/everforest-*.sh'],
  ['cli/lf/template.txt', 'cli/lf/colors-*'],
  ['cli/ls_colors/template.dircolors', 'cli/ls_colors/dircolors-*'],
  ['cli/ls_colors/template.fish', 'cli/ls_colors/everforest-*.fish'],
  ['cli/ls_colors/template.txt', 'cli/ls_colors/everforest-*.sh'],
  ['cli/mc/template.txt', 'cli/mc/everforest-*.ini'],
  ['cli/neofetch/template.txt', 'cli/neofetch/config-*.conf'],
  ['cli/ranger/template.txt', 'cli/ranger/colorscheme-*.py'],
  ['cli/ripgrep/template.txt', 'cli/ripgrep/.ripgreprc-*'],
  ['cli/starship/template.txt', 'cli/starship/starship-*.toml'],
  ['cli/tig/template.txt', 'cli/tig/config-*'],
  ['cli/tmux/template.txt', 'cli/tmux/everforest.tmux-*.conf'],
  ['cli/zoxide/template.txt', 'cli/zoxide/zoxide-*.sh'],
  ['cli/zsh/template.txt', 'cli/zsh/everforest-*.zsh'],
  ['editors/jetbrains/template.xml', 'editors/jetbrains/everforest-*.icls'],
  ['editors/sublime/template.tmTheme', 'editors/sublime/everforest-*.tmTheme'],
  ['editors/vim-nvim/template.lua', 'editors/vim-nvim/everforest-*.lua'],
  ['editors/vscode/template.json', 'editors/vscode/everforest-theme-*.json'],
  ['editors/zed/template.json', 'editors/zed/everforest-*.json'],
  ['terminals/alacritty/template.toml', 'terminals/alacritty/everforest-*.toml'],
  ['terminals/ghostty/template.conf', 'terminals/ghostty/everforest-*.conf'],
  ['terminals/kitty/template.conf', 'terminals/kitty/everforest-*.conf'],
  ['terminals/wezterm/template.lua', 'terminals/wezterm/everforest-*.lua'],
  ['terminals/windows-terminal/template.json', 'terminals/windows-terminal/everforest-*.json'],
  ['web/css/template.css', 'web/css/everforest-*.css'],
];

/** Tools that reject hex, so their output may only name ANSI colors. */
export const ansiOnlyTools = ['glances', 'htop', 'neofetch', 'ranger', 'tig'];

/** The LS_COLORS code of each file type in the dircolors database. */
const fileTypes = {
  RESET: 'rs',
  DIR: 'di',
  LINK: 'ln',
  MULTIHARDLINK: 'mh',
  FIFO: 'pi',
  SOCK: 'so',
  DOOR: 'do',
  BLK: 'bd',
  CHR: 'cd',
  ORPHAN: 'or',
  MISSING: 'mi',
  SETUID: 'su',
  SETGID: 'sg',
  CAPABILITY: 'ca',
  STICKY_OTHER_WRITABLE: 'tw',
  OTHER_WRITABLE: 'ow',
  STICKY: 'st',
  EXEC: 'ex',
};

const rgb = hex => [1, 3, 5].map(start => Number.parseInt(hex.slice(start, start + 2), 16));

/** Notations a template can ask for, as in `{{red|sgr}}`. */
const formats = {
  hex: color => color.slice(1),
  rgb: color => rgb(color).join(','),
  sgr: color => `38;2;${rgb(color).join(';')}`,
  sgrbg: color => `48;2;${rgb(color).join(';')}`,
};

export function read(file) {
  return fs.readFileSync(path.join(rootDir, file), 'utf8');
}

export function write(file, content) {
  fs.writeFileSync(path.join(rootDir, file), content);
}

export function exists(file) {
  return fs.existsSync(path.join(rootDir, file));
}

const palette = JSON.parse(read('palettes/everforest.json'));

/**
 * Collects the colors of one variant, and the names that templates can use for
 * the variant itself. Everforest has no black or white of its own. For terminals
 * upstream takes bg3 and fg, and swaps them between dark and light so that black
 * is always the darker of the two.
 */
export function getColors(variant) {
  const [mode, contrast] = variant.split('-');
  const title = `Everforest ${mode} ${contrast}`.replace(/ [a-z]/g, match => match.toUpperCase());
  const colors = {
    ...palette.variants[mode][contrast],
    ...palette.accents[mode],
    ...palette.grays[mode],
  };
  const dark = mode === 'dark';

  return {
    ...colors,
    black: dark ? colors.bg3 : colors.fg,
    white: dark ? colors.fg : colors.bg3,
    variant,
    mode,
    title,
    jetbrains_parent: dark ? 'Darcula' : 'Default',
  };
}

/** Replaces the placeholders and throws on any that has no value. */
function fill(template, text, values) {
  const filled = text.replace(/\{\{(\w+)(?:\|(\w+))?\}\}/g, (placeholder, key, format) => {
    const value = values[key];
    if (value === undefined || (format && !formats[format])) {
      throw new Error(`${template}: ${placeholder} has no value`);
    }
    return format ? formats[format](value) : value;
  });
  if (filled.includes('{{')) {
    throw new Error(`${template}: malformed placeholder`);
  }
  return filled;
}

/** Converts a dircolors database to the value of LS_COLORS. */
function toLsColors(database) {
  return database
    .split('\n')
    .map(line => line.replace(/#.*/, '').trim().split(/\s+/))
    .filter(([key, code]) => code && (key.startsWith('.') || fileTypes[key]))
    .map(([key, code]) => `${fileTypes[key] ?? `*${key}`}=${code}`)
    .join(':');
}

/** Renders one template for one variant. */
export function render(template, variant) {
  const values = getColors(variant);
  const database = 'cli/ls_colors/template.dircolors';
  if (template !== database) {
    values.ls_colors = toLsColors(fill(database, read(database), values));
  }
  return fill(template, read(template), values);
}
