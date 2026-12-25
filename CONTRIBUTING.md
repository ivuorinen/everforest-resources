# Contributing to Everforest Resources

All theme files are generated from one palette and a template per tool.

## Setup

    git clone https://github.com/ivuorinen/everforest-resources.git
    cd everforest-resources
    npm install
    npx playwright install

`.nvmrc` names the Node.js version. `./verify.sh` needs Docker, or Podman with
`ENGINE=podman`.

## Changing a theme

1. Edit the `template.*` file of the tool.
2. Run `npm run generate`.
3. Try the theme in the tool, or run `./verify.sh`.
4. Commit the template together with the generated files.

Files with a variant in their name are generated; a change in them is
overwritten. The pre-commit hook rejects a commit that leaves generated files
unstaged. It stages nothing itself.

`palettes/everforest.json` follows
[upstream Everforest](https://github.com/sainnhe/everforest). Change it only
when upstream changes.

## Placeholders

Colors, with `{{red}}` as the example:

- `{{red}}`: hex with a number sign
- `{{red|hex}}`: hex without it
- `{{red|rgb}}`: decimal values, separated by commas
- `{{red|sgr}}`: escape code parameters for text
- `{{red|sgrbg}}`: escape code parameters for a background

The names are:

- `fg`, `red`, `orange`, `yellow`, `green`, `aqua`, `blue`, `purple`
- `gray1`, `gray2`, `gray3`, from faint to strong
- `bg_dim`, `bg`, `bg1`, `bg2`, `bg3`, `bg4`, `bg5`
- `bg_visual`, `bg_red`, `bg_yellow`, `bg_green`, `bg_blue`, `bg_purple`
- `statusline1`, `statusline2`, `statusline3`
- `black` and `white`, the terminal colors; upstream swaps them in the light
  variants

Other values:

- `{{variant}}`: `dark-hard`
- `{{mode}}`: `dark` or `light`
- `{{title}}`: `Everforest Dark Hard`
- `{{jetbrains_parent}}`: the built-in scheme that a JetBrains scheme extends
- `{{ls_colors}}`: the value of `LS_COLORS`, made from
  `cli/ls_colors/template.dircolors`

An unknown placeholder stops the generator.

## Adding a tool

Follow section 5 of [AGENTS.md](AGENTS.md).

## Checks

    npm run lint         # Biome and EditorConfig
    npm run validate     # Palette, templates and generated files
    npm run test:unit    # Generator, validator, installer and git hook
    npm run test:e2e     # Web demo in Chromium, Firefox and WebKit
    npm run ci           # All of the above
    ./verify.sh          # Command line tools, Kitty and Neovim

The unit tests run the installer with a temporary home directory. To see what it
would do in your own:

    ./install.sh --dry-run

These jobs run on a pull request:

- Lint Check
- Validate Themes, with the unit tests
- Test Web Components
- Verify Installation Scripts, on Linux and macOS
- Verify Themes in Their Tools
- Security Scan
- commitlint

## Commit messages

Commits follow [Conventional Commits](https://www.conventionalcommits.org/):

    feat: add support for new terminal emulator
    fix: correct color mapping in dark variant
    docs: update installation instructions

## Help

Open an [issue](https://github.com/ivuorinen/everforest-resources/issues).

## License

Contributions are licensed under the MIT License of this project.
