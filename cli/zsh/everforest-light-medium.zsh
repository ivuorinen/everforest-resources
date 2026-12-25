# Everforest light-medium theme for Zsh
# Generated from template - do not edit manually

# Source this in ~/.zshrc after zsh-syntax-highlighting

export CLICOLOR=1

# Zsh syntax highlighting colors (if using zsh-syntax-highlighting)
if [[ -n "${ZSH_HIGHLIGHT_STYLES}" ]]; then
  # Commands and builtins
  ZSH_HIGHLIGHT_STYLES[command]='fg=#8da101'
  ZSH_HIGHLIGHT_STYLES[builtin]='fg=#8da101'
  ZSH_HIGHLIGHT_STYLES[alias]='fg=#8da101'
  ZSH_HIGHLIGHT_STYLES[function]='fg=#8da101'

  # Keywords
  ZSH_HIGHLIGHT_STYLES[reserved-word]='fg=#f85552'

  # Strings
  ZSH_HIGHLIGHT_STYLES[single-quoted-argument]='fg=#8da101'
  ZSH_HIGHLIGHT_STYLES[double-quoted-argument]='fg=#8da101'
  ZSH_HIGHLIGHT_STYLES[dollar-quoted-argument]='fg=#8da101'

  # Variables
  ZSH_HIGHLIGHT_STYLES[dollar-double-quoted-argument]='fg=#35a77c'
  ZSH_HIGHLIGHT_STYLES[back-double-quoted-argument]='fg=#35a77c'
  ZSH_HIGHLIGHT_STYLES[back-dollar-quoted-argument]='fg=#35a77c'

  # Options and flags
  ZSH_HIGHLIGHT_STYLES[single-hyphen-option]='fg=#dfa000'
  ZSH_HIGHLIGHT_STYLES[double-hyphen-option]='fg=#dfa000'

  # Paths
  ZSH_HIGHLIGHT_STYLES[path]='fg=#5c6a72'
  ZSH_HIGHLIGHT_STYLES[path_pathseparator]='fg=#939f91'

  # Comments
  ZSH_HIGHLIGHT_STYLES[comment]='fg=#939f91'

  # Errors
  ZSH_HIGHLIGHT_STYLES[unknown-token]='fg=#f85552'

  # Globbing
  ZSH_HIGHLIGHT_STYLES[globbing]='fg=#df69ba'

  # History expansion
  ZSH_HIGHLIGHT_STYLES[history-expansion]='fg=#f57d26'
fi

# Simple Everforest prompt example
# You can customize this further or use with prompt frameworks like Oh My Zsh
PROMPT='%F{#3a94c5}%n%f@%F{#8da101}%m%f:%F{#dfa000}%~%f%# '
