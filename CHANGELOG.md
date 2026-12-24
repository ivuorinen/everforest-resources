# Changelog

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Themes for 5 terminals, 5 editors and 25 command line tools, and CSS for the
  web, each in six variants
- Generator that writes every theme from the upstream Everforest palette and one
  template per tool
- Installer for Linux and macOS
- VS Code extension, and a Neovim module to select a variant
- `verify.sh`, which starts the tools with their themes in a container

### Changed

- The palette matches upstream Everforest. Backgrounds and grays differed
  before, and light variants used the accent colors of the dark ones.
- Command line tools use the exact colors where they can, instead of only the
  colors of the terminal.
- Alacritty themes are TOML, JetBrains themes are `.icls` files and fish themes
  are native `.theme` files.
- The installer writes every variant to its own file and prints how to activate
  it.

### Fixed

- Themes that their tools rejected or ignored: Atuin, bat, bottom, eza, fish,
  GitUI, Glances, htop, jq, less, lf, Midnight Commander, Neofetch, Neovim,
  ripgrep, tig, Zed and Zsh
- Unreadable changed lines in delta
- The installer stopped after the first variant in a new home directory, and
  reported failed backups as successful.
- The old fish files erased all fish colors at every start. The installer
  removes them.
- VS Code did not load the copied themes. The installer now installs them as an
  extension.

### Removed

- The fd theme. fd has no color settings and uses `LS_COLORS`.
