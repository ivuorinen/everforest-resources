# Command Line Themes

    ./install.sh cli

installs a theme for every tool below that it finds, and prints how to activate
it. [INSTALLATION.md](INSTALLATION.md) describes the options.

## Tools with the exact Everforest colors

These need a terminal with 24-bit color. Most current terminals have it, and
announce it with `COLORTERM=truecolor`. In tmux, add this to `tmux.conf`:

    set -as terminal-features ",*:RGB"

- **Atuin**: interactive search
- **bat**: syntax highlighting
- **bottom**, **btop**: graphs, tables and borders
- **delta**: diffs. Git uses delta when `core.pager` and
  `interactive.diffFilter` are set, see the
  [delta documentation](https://dandavison.github.io/delta/get-started.html).
- **eza**: file types, permissions and git status
- **fish**: command line and completion colors, for fish 3.4 or later
- **fzf**, **zoxide**: the selection list
- **GitUI**, **LazyGit**: the whole interface
- **jq**: output colors. Versions before 1.8 cannot show 24-bit colors and get
  the colors of the terminal.
- **less**: headings and emphasis, for example in manual pages
- **lf**, **ls**, **tree** and other tools that read `LS_COLORS`: file types. fd
  has no theme of its own and also reads `LS_COLORS`.
- **Midnight Commander**: the whole interface
- **ripgrep**: matches, paths and line numbers
- **Starship**: a prompt. Its symbols need a
  [Nerd Font](https://www.nerdfonts.com).
- **tmux**: status line, panes and messages
- **Zsh**: a prompt, and colors for zsh-syntax-highlighting

## Tools with the colors of the terminal

**Glances**, **htop**, **Neofetch**, **ranger** and **tig** cannot use other
colors than those of the terminal. They match Everforest when the terminal does,
so install a terminal theme as well.

## Verification

    ./verify.sh

starts the tools in a Debian container and looks for the theme colors in their
output. For Glances and htop it only checks that they start with the theme.
GitUI and Neofetch are not packaged in Debian and are not covered.
