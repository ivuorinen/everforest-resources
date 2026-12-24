# Everforest Resources

[Everforest](https://github.com/sainnhe/everforest) color themes for terminals,
editors, command line tools and the web. This is not an official Everforest
project. The colors are the unchanged upstream palette.

## Installation

    git clone https://github.com/ivuorinen/everforest-resources.git
    cd everforest-resources
    ./install.sh --dry-run    # Show what would be installed
    ./install.sh              # Install all variants for the tools it finds

The installer then prints how to activate each theme. It changes no existing
configuration. [docs/INSTALLATION.md](docs/INSTALLATION.md) has the details.

## Themes

Every theme has six variants: `dark-hard`, `dark-medium`, `dark-soft`,
`light-hard`, `light-medium` and `light-soft`.

- **Terminals**: Alacritty, Ghostty, Kitty, WezTerm, Windows Terminal
- **Editors**: JetBrains IDEs, Neovim, Sublime Text, VS Code, Zed
- **Command line**: Atuin, bat, bottom, btop, delta, eza, fish, fzf, GitUI,
  Glances, htop, jq, LazyGit, less, lf, LS_COLORS, Midnight Commander, Neofetch,
  ranger, ripgrep, Starship, tig, tmux, zoxide, Zsh. See
  [docs/CLI.md](docs/CLI.md).
- **Web**: CSS variables and utility classes. `npm run demo` serves an example:
  <http://127.0.0.1:3000/docs/examples/web-demo.html>

## Contrast

Text in the foreground color has a contrast of at least 4.5:1 on the main
background in every variant. The accent colors of the light variants do not
reach that: they range from 1.9:1 to 3.3:1. In the dark variants only the red of
`dark-soft` is below it, with 4.1:1. On a website, use these colors for
decoration and not for text that has to be read.

## Development

The themes are generated from `palettes/everforest.json` and one template per
tool. [CONTRIBUTING.md](CONTRIBUTING.md) describes how to change them.

## License

[MIT](LICENSE). The palette is the work of [sainnhe](https://github.com/sainnhe)
and is also under the MIT License, see [THIRD_PARTY.md](THIRD_PARTY.md).
