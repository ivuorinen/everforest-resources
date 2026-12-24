#!/usr/bin/env bash

# Installs the Everforest themes for the tools it finds. Works with the bash 3.2
# of macOS.

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKUP_DIR="$HOME/.everforest-backup-$(date +%Y%m%d-%H%M%S)"
readonly SCRIPT_DIR BACKUP_DIR
readonly VARIANTS="dark-hard dark-medium dark-soft light-hard light-medium light-soft"

variants="${EVERFOREST_VARIANT:-}"
category="all"
dry_run=false
force=false
backup=false
found=0
failed=0
kept=0
hints=""

# One line per theme file, except for VS Code, see install_vscode:
#   category | command | directory | source | file | how to activate it
#
# A theme is installed when the command exists or the directory does. The
# directory is relative to the home directory and may be a pattern, the file is
# relative to the directory. A * in the last three columns stands for the
# variant. It is part of every file name, so variants never overwrite each other.
themes() {
  cat <<'EOF'
terminals|alacritty|.config/alacritty|terminals/alacritty/everforest-*.toml|themes/everforest-*.toml|Alacritty: import = ["~/.config/alacritty/themes/everforest-*.toml"] under [general] in alacritty.toml
terminals|ghostty|.config/ghostty|terminals/ghostty/everforest-*.conf|themes/everforest-*|Ghostty: theme = everforest-* in the config file
terminals|kitty|.config/kitty|terminals/kitty/everforest-*.conf|themes/everforest-*.conf|Kitty: include themes/everforest-*.conf in kitty.conf
terminals|wezterm|.config/wezterm|terminals/wezterm/everforest-*.lua|colors/everforest-*.lua|WezTerm: config.colors = require("colors.everforest-*") in wezterm.lua
terminals||AppData/Local|terminals/windows-terminal/everforest-*.json|Microsoft/Windows Terminal/Fragments/everforest-resources/everforest-*.json|Windows Terminal: restart it and choose the color scheme in the settings
editors|nvim|.config/nvim|editors/vim-nvim/everforest-*.lua|colors/everforest-*.lua|Neovim: vim.cmd.colorscheme("everforest-*") in init.lua
editors|nvim|.config/nvim|editors/vim-nvim/everforest_minimal.lua|lua/everforest_minimal.lua|
editors||.config/JetBrains/*20[0-9][0-9].*|editors/jetbrains/everforest-*.icls|colors/everforest-*.icls|JetBrains: restart the IDE and choose Settings > Editor > Color Scheme
editors||Library/Application Support/JetBrains/*20[0-9][0-9].*|editors/jetbrains/everforest-*.icls|colors/everforest-*.icls|JetBrains: restart the IDE and choose Settings > Editor > Color Scheme
editors|zed|.config/zed|editors/zed/everforest-*.json|themes/everforest-*.json|Zed: run "theme selector: toggle"
editors||.config/sublime-text/Packages/User|editors/sublime/everforest-*.tmTheme|everforest-*.tmTheme|Sublime Text: Preferences > Select Color Scheme
editors||Library/Application Support/Sublime Text/Packages/User|editors/sublime/everforest-*.tmTheme|everforest-*.tmTheme|Sublime Text: Preferences > Select Color Scheme
cli|atuin|.config/atuin|cli/atuin/everforest-*.toml|themes/everforest-*.toml|Atuin: name = "everforest-*" under [theme] in config.toml
cli|bat|.config/bat|cli/bat/everforest-*.tmTheme|themes/everforest-*.tmTheme|bat: run "bat cache --build", then add --theme=everforest-* to its config file
cli|btm|.config/bottom|cli/bottom/bottom-*.toml|themes/everforest-*.toml|bottom: btm -C ~/.config/bottom/themes/everforest-*.toml
cli|btop|.config/btop|cli/btop/everforest-*.theme|themes/everforest-*.theme|btop: color_theme = "everforest-*" in btop.conf
cli|delta|.config/delta|cli/delta/gitconfig-*.delta|themes/everforest-*.gitconfig|delta: git config --global include.path ~/.config/delta/themes/everforest-*.gitconfig
cli|eza|.config/eza|cli/eza/everforest-*.sh|themes/everforest-*.sh|eza: source ~/.config/eza/themes/everforest-*.sh (or .fish)
cli|eza|.config/eza|cli/eza/everforest-*.fish|themes/everforest-*.fish|
cli|fish|.config/fish|cli/fish/everforest-*.theme|themes/everforest-*.theme|fish: fish_config theme choose everforest-*
cli|fzf|.config/fzf|cli/fzf/everforest-*.sh|themes/everforest-*.sh|fzf: source ~/.config/fzf/themes/everforest-*.sh (or .fish)
cli|fzf|.config/fzf|cli/fzf/everforest-*.fish|themes/everforest-*.fish|
cli|gitui|.config/gitui|cli/gitui/theme-*.ron|themes/everforest-*.ron|GitUI: gitui --theme themes/everforest-*.ron
cli|glances|.config/glances|cli/glances/glances-*.conf|themes/everforest-*.conf|Glances: glances -C ~/.config/glances/themes/everforest-*.conf
cli|htop|.config/htop|cli/htop/htoprc-*|themes/everforest-*|htop: color_scheme=0 in htoprc
cli|jq|.config/jq|cli/jq/jq-colors-*.sh|themes/everforest-*.sh|jq: source ~/.config/jq/themes/everforest-*.sh
cli|lazygit|.config/lazygit|cli/lazygit/config-*.yml|themes/everforest-*.yml|LazyGit: export LG_CONFIG_FILE=~/.config/lazygit/config.yml,~/.config/lazygit/themes/everforest-*.yml
cli|less|.config/less|cli/less/everforest-*.sh|themes/everforest-*.sh|less: source ~/.config/less/themes/everforest-*.sh
cli|lf|.config/lf|cli/lf/colors-*|themes/everforest-*|lf: copy ~/.config/lf/themes/everforest-* to ~/.config/lf/colors
cli|ls|.config/ls_colors|cli/ls_colors/everforest-*.sh|themes/everforest-*.sh|LS_COLORS (ls, fd, tree): source ~/.config/ls_colors/themes/everforest-*.sh (or .fish)
cli|ls|.config/ls_colors|cli/ls_colors/everforest-*.fish|themes/everforest-*.fish|
cli|ls|.config/ls_colors|cli/ls_colors/dircolors-*|themes/everforest-*.dircolors|
cli|mc|.local/share/mc|cli/mc/everforest-*.ini|skins/everforest-*.ini|Midnight Commander: mc --skin everforest-*
cli|neofetch|.config/neofetch|cli/neofetch/config-*.conf|themes/everforest-*.conf|Neofetch: neofetch --config ~/.config/neofetch/themes/everforest-*.conf
cli|ranger|.config/ranger|cli/ranger/colorscheme-*.py|colorschemes/everforest-*.py|ranger: set colorscheme everforest-* in rc.conf
cli|rg|.config/ripgrep|cli/ripgrep/.ripgreprc-*|themes/everforest-*|ripgrep: export RIPGREP_CONFIG_PATH=~/.config/ripgrep/themes/everforest-*
cli|starship|.config/starship|cli/starship/starship-*.toml|themes/everforest-*.toml|Starship: export STARSHIP_CONFIG=~/.config/starship/themes/everforest-*.toml
cli|tig|.config/tig|cli/tig/config-*|themes/everforest-*|tig: source ~/.config/tig/themes/everforest-* in ~/.config/tig/config
cli|tmux|.config/tmux|cli/tmux/everforest.tmux-*.conf|themes/everforest-*.conf|tmux: source-file ~/.config/tmux/themes/everforest-*.conf in tmux.conf
cli|zoxide|.config/zoxide|cli/zoxide/zoxide-*.sh|themes/everforest-*.sh|zoxide: source ~/.config/zoxide/themes/everforest-*.sh
cli|zsh|.config/zsh|cli/zsh/everforest-*.zsh|themes/everforest-*.zsh|Zsh: source ~/.config/zsh/themes/everforest-*.zsh in ~/.zshrc
web|cat|.everforest-web|web/css/everforest-*.css|everforest-*.css|
web|cat|.everforest-web|web/css/everforest.css|everforest.css|Web: link ~/.everforest-web/everforest.css, which follows the light or dark preference
EOF
}

usage() {
  cat <<EOF
Usage: $0 [OPTIONS] [CATEGORY]

Installs the themes for every supported tool that is found. Activating a theme
is left to you; the installer prints how.

OPTIONS:
    -h, --help            Show this help
    -v, --variant NAME    Install one variant instead of all six. VS Code always
                          gets all six
    -b, --backup          Copy every file to ~/.everforest-backup-* before
                          replacing it
    -n, --dry-run         Show what would be installed, change nothing
    -f, --force           Also replace files that are not Everforest themes
    --list-variants       List the variants

CATEGORIES:
    all (default), terminals, editors, cli, web

VARIANTS:
    ${VARIANTS// /, }

EVERFOREST_VARIANT sets the variant when --variant is not given.
EOF
}

warn() { printf '%s\n' "$*" >&2; }

usage_error() {
  warn "Error: $1"
  usage >&2
  exit 1
}

# Copies a file into the backup directory. A failed copy ends the run, because
# the next step would replace the only copy there is.
back_up() {
  local copy="$BACKUP_DIR/${1#"$HOME"/}"
  if ! { mkdir -p "$(dirname "$copy")" && cp -p "$1" "$copy"; }; then
    warn "Error: cannot back up $1, stopping before it is changed"
    exit 1
  fi
}

# Installs one file. A file without the word Everforest in it was not written by
# this installer and is kept unless --force is given.
install_file() {
  local source="$SCRIPT_DIR/$1" destination="$2"

  if [[ ! -f "$source" ]]; then
    warn "Error: missing source file $source"
    failed=$((failed + 1))
    return
  fi
  if [[ -e "$destination" ]]; then
    if cmp -s "$source" "$destination"; then
      return
    fi
    if [[ "$force" == false ]] && ! grep -qi everforest "$destination"; then
      warn "Keeping $destination, which is not an Everforest theme (--force replaces it)"
      kept=$((kept + 1))
      return
    fi
  fi
  if [[ "$dry_run" == true ]]; then
    echo "Would install $destination"
    return
  fi
  if [[ "$backup" == true && -e "$destination" ]]; then
    back_up "$destination"
  fi
  if mkdir -p "$(dirname "$destination")" && cp "$source" "$destination"; then
    echo "Installed $destination"
  else
    failed=$((failed + 1))
  fi
}

# Installs the themes in VS Code as one extension, which always has all variants
# because its manifest names them. Copying the files is not enough: VS Code only
# loads the extensions that it has registered itself.
install_vscode() {
  local command="$1" build

  found=$((found + 1))
  hints+='  VS Code: run "Preferences: Color Theme"'$'\n'
  if [[ "$dry_run" == true ]]; then
    echo "Would install the VS Code extension with $command --install-extension"
    return
  fi
  build="$(mktemp -d)"
  mkdir "$build/extension"
  if cp "$SCRIPT_DIR"/editors/vscode/{package,everforest-theme-*}.json "$build/extension" &&
    (cd "$build" && pack_extension) &&
    "$command" --install-extension "$build/everforest.vsix" --force; then
    echo "Installed the VS Code extension with $command"
  else
    warn "Error: could not install the VS Code extension with $command"
    failed=$((failed + 1))
  fi
  rm -r "$build"
}

# macOS always has zip, many Linux systems only have Python.
pack_extension() {
  if command -v zip >/dev/null 2>&1; then
    zip -qr everforest.vsix extension
  else
    python3 -m zipfile -c everforest.vsix extension
  fi
}

# Earlier versions put these files where fish runs them at every start. Their
# colors begin with an unquoted #, a comment in fish, so each start erased the
# colors of the user.
remove_old_fish_files() {
  local variant file
  for variant in $VARIANTS; do
    file="$HOME/.config/fish/conf.d/everforest-$variant.fish"
    if [[ ! -f "$file" ]] || ! grep -q '^# Everforest .* theme for fish shell' "$file"; then
      continue
    fi
    if [[ "$dry_run" == true ]]; then
      echo "Would remove $file"
      continue
    fi
    if [[ "$backup" == true ]]; then
      back_up "$file"
    fi
    rm "$file"
    echo "Removed $file, which erased the fish colors"
  done
}

while [[ $# -gt 0 ]]; do
  case $1 in
  -h | --help)
    usage
    exit 0
    ;;
  -v | --variant)
    [[ $# -ge 2 ]] || usage_error "$1 needs a value"
    variants="$2"
    shift
    ;;
  -b | --backup) backup=true ;;
  -n | --dry-run) dry_run=true ;;
  -f | --force) force=true ;;
  --list-variants)
    printf '%s\n' "${VARIANTS// /$'\n'}"
    exit 0
    ;;
  all | terminals | editors | cli | web) category="$1" ;;
  *) usage_error "unknown argument $1" ;;
  esac
  shift
done

if [[ -n "$variants" && " $VARIANTS " != *" $variants "* ]]; then
  usage_error "unknown variant $variants"
fi
hint_variant="${variants:-VARIANT}"
variants="${variants:-$VARIANTS}"

if [[ "$category" == all || "$category" == cli ]]; then
  remove_old_fish_files
fi

if [[ "$category" == all || "$category" == editors ]]; then
  for vscode in code code-insiders codium; do
    if command -v "$vscode" >/dev/null 2>&1; then
      install_vscode "$vscode"
    fi
  done
fi

while IFS='|' read -r theme_category tool directory source file hint; do
  if [[ "$category" != all && "$category" != "$theme_category" ]]; then
    continue
  fi
  if ! roots="$(compgen -G "$HOME/$directory")"; then
    if [[ -z "$tool" ]] || ! command -v "$tool" >/dev/null 2>&1; then
      continue
    fi
    roots="$HOME/$directory"
  fi

  found=$((found + 1))
  if [[ "$source" != *\** ]]; then
    source_variants="none"
  else
    source_variants="$variants"
  fi
  while IFS= read -r root; do
    for variant in $source_variants; do
      install_file "${source/\*/$variant}" "$root/${file/\*/$variant}"
    done
  done <<<"$roots"

  hint="${hint//\*/$hint_variant}"
  if [[ -n "$hint" && "$hints" != *"$hint"* ]]; then
    hints+="  $hint"$'\n'
  fi
done < <(themes)

if [[ "$found" -eq 0 ]]; then
  echo "No supported tool found for the category $category"
  exit 0
fi
if [[ "$kept" -gt 0 ]]; then
  warn "$kept file(s) kept; --force --backup replaces them and keeps a copy"
fi
if [[ "$failed" -gt 0 ]]; then
  warn "Error: $failed file(s) could not be installed"
  exit 1
fi

echo
echo "To activate a theme:"
printf '%s' "$hints"
if [[ "$hint_variant" == VARIANT ]]; then
  echo "VARIANT is one of ${VARIANTS// /, }"
fi
if [[ -d "$BACKUP_DIR" ]]; then
  echo "Replaced files were copied to $BACKUP_DIR"
fi
