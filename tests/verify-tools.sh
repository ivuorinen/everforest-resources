#!/usr/bin/env bash

# Runs inside the container of verify.sh: installs the themes, starts every tool
# with every variant and looks for a color of that variant in the output. The
# exit status alone proves nothing, as most tools skip a theme they cannot read.

set -uo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/.." || exit 1
readonly PALETTE="$PWD/palettes/everforest.json"
readonly CONFIG="$HOME/.config"
failures=0

bash install.sh >/dev/null || exit 1

# Prints a palette color as #rrggbb.
hex() {
  jq -r --arg mode "${variant%-*}" --arg contrast "${variant#*-}" --arg name "$1" \
    '.variants[$mode][$contrast] + .accents[$mode] + .grays[$mode] | .[$name]' "$PALETTE"
}

# Prints a palette color the way terminals receive it, as r;g;b.
rgb() {
  local color
  color="$(hex "$1")"
  printf '%d;%d;%d' "0x${color:1:2}" "0x${color:3:2}" "0x${color:5:2}"
}

report() {
  if [[ "$1" == ok ]]; then
    echo "ok      $variant $2"
  else
    echo "FAILED  $variant $2: $3"
    failures=$((failures + 1))
  fi
}

# expect NAME TEXT COMMAND...: the output of the command has to contain the text.
expect() {
  local name="$1" text="$2" output
  shift 2
  output="$("$@" 2>&1)"
  if [[ "$output" == *"$text"* ]]; then
    report ok "$name"
  else
    report failed "$name" "no '$text' in: $(cat -v <<<"$output" | head -5)"
  fi
}

# expect_screen NAME TEXT COMMAND: the same for a full-screen program. It gets
# ten seconds, because some draw their first screen before they read the theme.
expect_screen() {
  local name="$1" text="$2" screen="" attempt
  tmux -L screen -f "$HOME/screen.conf" new-session -d -x 120 -y 40 "$3; sleep 9"
  for attempt in {1..50}; do
    sleep 0.2
    screen="$(tmux -L screen capture-pane -e -p)"
    [[ "$screen" == *"$text"* ]] && break
  done
  tmux -L screen kill-server
  if [[ "$screen" == *"$text"* ]]; then
    report ok "$name"
  else
    report failed "$name" "no '$text' after $attempt attempts in: $(cat -v <<<"$screen" | grep . | head -5)"
  fi
}

mkdir -p "$HOME/files/directory" "$HOME/repository" "$CONFIG/lf" "$CONFIG/tig" "$CONFIG/mc"
cd "$HOME/files" || exit 1
echo hello >document.txt
echo '{"key":"value"}' >data.json
cd "$HOME/repository" || exit 1
git init --quiet
git config user.name verify
git config user.email verify@example.invalid
printf 'one two\nsame\n' >file
git add file
git commit --quiet --message initial
printf 'one three\nsame\n' >file
cd "$HOME/files" || exit 1
bat cache --build >/dev/null
# With the TERM values of tmux, lazygit and lf reduce the theme to 256 colors.
echo 'set -g default-terminal xterm-256color' >"$HOME/screen.conf"
ATUIN_SESSION="$(atuin uuid)"
export ATUIN_SESSION
atuin history end --exit 0 -- "$(atuin history start -- hello)"

for variant in $(bash /repo/install.sh --list-variants); do
  theme="themes/everforest-$variant"

  expect ls "$(rgb blue)" bash -c "source $CONFIG/ls_colors/$theme.sh; ls --color=always"
  expect fd "$(rgb blue)" bash -c "source $CONFIG/ls_colors/$theme.sh; fd --color=always"
  expect eza "$(rgb yellow)" bash -c "source $CONFIG/eza/$theme.sh; eza --color=always -l"
  expect rg "$(rgb green)" env RIPGREP_CONFIG_PATH="$CONFIG/ripgrep/$theme" \
    rg --color=always hello document.txt
  expect bat "$(rgb green)" bat --color=always --theme="everforest-$variant" data.json
  expect delta "$(rgb bg_green)" bash -c \
    "git -C ~/repository diff | delta --config $CONFIG/delta/$theme.gitconfig"
  expect starship "$(rgb bg2)" env STARSHIP_CONFIG="$CONFIG/starship/$theme.toml" starship prompt

  expect fish "$(hex green | tr -d '#')" fish --command \
    "fish_config theme choose everforest-$variant; echo \$fish_color_command"
  for tool in ls_colors eza fzf; do
    expect "$tool for fish" "colors ok" fish --no-config --command \
      "source $CONFIG/$tool/$theme.fish; and set --names --export | string match --quiet --regex 'COLORS|FZF_DEFAULT_OPTS'; and echo colors ok"
  done
  expect zsh "fg=$(hex green)" zsh --no-rcs -c \
    "source /usr/share/zsh-syntax-highlighting/zsh-syntax-highlighting.zsh; source $CONFIG/zsh/$theme.zsh; print \$ZSH_HIGHLIGHT_STYLES[command]"
  expect kitty "$(hex bg)" kitty +runpy \
    "from kitty.config import load_config; bad = []; options = load_config('$CONFIG/kitty/$theme.conf', accumulate_bad_lines=bad); print(bad or options.background.as_sharp)"
  expect neovim "$(hex bg)" nvim --headless +"colorscheme everforest-$variant" \
    +"lua io.write(('#%06x'):format(vim.api.nvim_get_hl(0, { name = 'Normal' }).bg))" +quit
  expect "neovim setup" "everforest-$variant" nvim --headless \
    +"lua require('everforest_minimal').setup({ variant = '${variant%-*}', contrast = '${variant#*-}' }); io.write(vim.g.colors_name)" +quit

  expect_screen less "$(rgb blue)" \
    "source $CONFIG/less/$theme.sh; printf 'x\bxy\by\n' | less"
  expect_screen fzf "$(rgb green)" "source $CONFIG/fzf/$theme.sh; ls | fzf --query=d"
  expect_screen zoxide "$(rgb green)" \
    "source $CONFIG/zoxide/$theme.sh; ls | FZF_DEFAULT_OPTS=\$_ZO_FZF_OPTS fzf --query=d"
  expect_screen btm "$(rgb bg4)" "btm -C $CONFIG/bottom/$theme.toml"
  expect_screen lazygit "$(rgb gray1)" \
    "cd ~/repository && lazygit --use-config-file=$CONFIG/lazygit/$theme.yml"

  mkdir -p "$CONFIG/btop" "$CONFIG/atuin"
  echo "color_theme = \"everforest-$variant\"" >"$CONFIG/btop/btop.conf"
  expect_screen btop "$(rgb bg)" btop
  cp "$CONFIG/lf/$theme" "$CONFIG/lf/colors"
  expect_screen lf "$(rgb blue)" "env -u LS_COLORS lf ~/files"
  expect_screen mc "$(rgb bg)" "mc --nosubshell --skin everforest-$variant ~/files"
  printf '[theme]\nname = "everforest-%s"\n' "$variant" >"$CONFIG/atuin/config.toml"
  expect_screen atuin "$(rgb gray2)" "atuin search --interactive"

  tmux -L theme -f "$CONFIG/tmux/$theme.conf" new-session -d "sleep 9"
  expect tmux "$(hex bg)" tmux -L theme show-options -g status-style
  tmux -L theme kill-server
done

# These only know the colors of the terminal, so there is no palette color to
# look for: blue directories are 34 and a yellow header is 33. The jq of Debian is
# older than 1.8, the first version with 24-bit colors.
for variant in $(bash /repo/install.sh --list-variants); do
  echo "set colorscheme everforest-$variant" >"$CONFIG/ranger/rc.conf"
  expect_screen ranger "[34m" "ranger ~/files"
  echo "source $CONFIG/tig/themes/everforest-$variant" >"$CONFIG/tig/config"
  expect_screen tig "[33m" "cd ~/repository && tig show"
  expect jq "[0;34m" bash -c \
    "source $CONFIG/jq/themes/everforest-$variant.sh; jq --color-output . data.json"
  expect glances "cpu.user" timeout 20 glances -C "$CONFIG/glances/themes/everforest-$variant.conf" \
    --stdout cpu.user --stop 1
  expect_screen htop "[1m" "HTOPRC=$CONFIG/htop/themes/everforest-$variant htop"
done

if [[ "$failures" -gt 0 ]]; then
  echo "$failures check(s) failed"
  exit 1
fi
echo "All tools accepted their themes"
