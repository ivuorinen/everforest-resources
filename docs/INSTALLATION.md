# Installation

## With the installer

    ./install.sh [OPTIONS] [CATEGORY]

The categories are `terminals`, `editors`, `cli`, `web` and `all`, the default.
`./install.sh --help` lists the options. Examples:

    ./install.sh --dry-run                    # Change nothing, show the files
    ./install.sh --variant light-medium cli   # One variant, command line tools
    ./install.sh --force --backup             # Replace files, keep copies

A tool is found when its command or its configuration directory exists. The
installer:

- copies the themes into the theme directory of each tool, as separate files for
  each variant
- replaces Everforest themes of an earlier version
- keeps any other file that has the same name, unless `--force` is given
- does not activate a theme; it prints the setting for each tool it found

Before it replaces a file, `--backup` copies it to `~/.everforest-backup-*`.

VS Code gets one extension with all six variants, also with `--variant`. It is
only found by its command: `code`, `code-insiders` or `codium`. On macOS, "Shell
Command: Install 'code' command in PATH" in VS Code adds it. Packing the
extension needs `zip` or Python 3.

Earlier versions installed `~/.config/fish/conf.d/everforest-*.fish`. Those
files erased all fish colors at every start, so the installer removes them.

## By hand

Copy the file of your variant from `terminals/`, `editors/` or `cli/`. The table
at the top of `install.sh` lists where each file belongs and which setting
activates it. For Alacritty, for example:

    mkdir -p ~/.config/alacritty/themes
    cp terminals/alacritty/everforest-dark-medium.toml \
      ~/.config/alacritty/themes/

and in `~/.config/alacritty/alacritty.toml`:

    [general]
    import = ["~/.config/alacritty/themes/everforest-dark-medium.toml"]

In VS Code, run "Developer: Install Extension from Location..." and select the
directory `editors/vscode`. Copying the files into `~/.vscode/extensions` does
not work, because VS Code only loads extensions that it has registered.

In Neovim, `:colorscheme everforest-dark-medium` is enough. The
`everforest_minimal` module selects the same themes from Lua:

    require("everforest_minimal").setup({ variant = "dark", contrast = "hard" })

## Web

Link one variant, or `everforest.css`, which follows the light or dark
preference of the reader:

    <link rel="stylesheet" href="everforest-dark-medium.css">

The stylesheets define variables such as `--everforest-bg` and
`--everforest-green`, utility classes such as `text-everforest-green`, and
components such as `everforest-button`.

## Changing the variant

Activate the other file. All variants are installed next to each other unless
`--variant` was given.

## Removing the themes

Undo the setting that activates the theme, then delete the files named
`everforest-*`, `~/.config/nvim/lua/everforest_minimal.lua` and
`~/.everforest-web`. For VS Code:

    code --uninstall-extension ivuorinen.everforest-resources
