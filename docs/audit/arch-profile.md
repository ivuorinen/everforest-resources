# Architecture Profile

Generated: 2026-12-24

## Detected Patterns

Detected: none

No catalogued pattern matches with Medium confidence or higher. No directory or
class name matches a pattern signal. The repository is a static asset generator
with an installer. It has no layers, services, domain model or persistence.

Evidence:

- `scripts/themes.mjs` holds the list of themes and the renderer. It reads
  `palettes/everforest.json` and imports no other project file.
- `scripts/generate-themes.mjs` and `scripts/validate.mjs` import it, and
  neither imports the other. The tests import it too.
- `install.sh`, `verify.sh`, `scripts/archive.sh` and `tests/verify-tools.sh` are
  Bash and use no Node.js module. `verify.sh` runs `tests/verify-tools.sh`, which
  runs `install.sh`.

Closest partial signals:

- Pipe and Filter, Low confidence. `render` fills a template from the palette
  and the generator writes the result. Only `LS_COLORS` has a second step: one
  template is rendered, converted and inserted into others.

## Detected Combination

None

## Inferred Structural Rules

None. Confidence: none, manual review required.

Rules the repository declares for itself (AGENTS.md sections 1 and 2), listed
as declared and not inferred:

- Colors come from `palettes/everforest.json` only.
- Generated files are not edited by hand.
- Themes use the exact colors. Exceptions are glances, htop, neofetch, ranger and
  tig, which use ANSI colors, and jq before 1.8, which falls back to them.

## Ambiguities & Contradictions

- `install.sh` has its own list of theme files next to `targets` in
  `scripts/themes.mjs`, because it has to run without Node.js. A test in
  `tests/install.test.mjs` fails when a generated theme is not installed.
- Three hand-written files name the variants, as AGENTS.md section 3 states:
  `editors/vscode/package.json`, `editors/vim-nvim/everforest_minimal.lua` and
  `web/css/everforest.css`.

## Drift

Compared with the profile made before the audit fixes of the same day:

- `scripts/themes.mjs` is new. The generator and the validator share it.
- `palettes/everforest.yaml`, which nothing read, is deleted.
- `cli/ls_colors/dircolors`, which claimed to be generated and was not, is
  replaced by generated files for each variant.
- `web/css/everforest.css` no longer claims to be generated.
- The declared rule that all command line themes use ANSI colors is replaced by
  the rule above, so the templates no longer contradict it.
