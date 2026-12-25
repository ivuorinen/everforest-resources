# Everforest Resources — Specification

LLM AGENTS SHALL NOT DEVIATE FROM THE THEME SPEC. If a task conflicts with it,
stop and ask.

## 1. Rules

- Colors MUST come from `palettes/everforest.json`. Never write a hex color into
  a template, a script or a document.
- The palette MUST match upstream Everforest, as documented in
  <https://github.com/sainnhe/everforest/blob/master/palette.md> and on
  <https://everforest.vercel.app/palette>. Never adjust a color, also not to
  improve contrast.
- Generated files MUST NOT be edited by hand. They have the variant in their
  name. Edit the template and run `npm run generate`.
- Commit the template or palette together with the regenerated files.
- Every theme MUST exist in all six variants: dark and light, each in hard,
  medium and soft.
- Documentation uses indented code blocks. Fenced blocks are not allowed.
- Commit messages follow Conventional Commits.

`npm run validate` checks the colors, the variants, the generated files and the
code blocks.

## 2. Colors

- Use the exact upstream colors wherever a tool supports them: as hex, as RGB
  values or as 24-bit escape codes.
- glances, htop, neofetch, ranger and tig only know the colors of the terminal.
  Their themes MUST use ANSI names or numbers. The list is `ansiOnlyTools` in
  `scripts/themes.mjs`.
- jq before 1.8 rejects 24-bit colors. Its theme falls back to ANSI codes there.
- Assign colors to roles as upstream does in `colors/everforest.vim`. Examples:
  strings and functions green, keywords red, types yellow, numbers purple,
  comments gray2, selections `bg_visual`.
- File types: archives bold yellow, images and video purple, documents blue.

## 3. Structure

- `palettes/everforest.json`: the only source of colors.
- `scripts/themes.mjs`: the list of themes (`targets`) and the renderer.
- `cli/`, `terminals/`, `editors/`, `web/css/`: templates next to their output.
- `editors/vscode/package.json`, `editors/vim-nvim/everforest_minimal.lua` and
  `web/css/everforest.css` name the variants and are written by hand.
- `install.sh`: installs the themes. The table at its top lists the source, the
  destination and the activation of every file. VS Code gets an extension.
- `verify.sh`: starts the tools with their themes in a Debian container.
- `scripts/archive.sh`: packs the release archives. The release workflow runs it
  for every `v*` tag.
- `docs/audit/`: written by the audit tool, not by hand.

## 4. Installer

- Every installed theme has the variant in its path, so variants and existing
  configuration do not overwrite each other.
- An Everforest file is replaced. Any other file is kept, unless `--force` is
  given.
- It never activates a theme or edits a configuration file of the user.
- It MUST run on bash 3.2, the version of macOS.

## 5. Adding a theme

- Read the current documentation of the tool first. Most tools ignore unknown
  keys without a message, so a wrong name looks like a working theme.
- Add the template, a line in `targets` and a line in the table of
  `install.sh`.
- Add the package to `verify.sh` and a check to `tests/verify-tools.sh`, then
  run `./verify.sh`.

`CONTRIBUTING.md` describes the placeholders and the commands.
