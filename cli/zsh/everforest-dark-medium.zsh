# Everforest dark-medium theme for Zsh
# Generated from template - do not edit manually

# Source this in ~/.zshrc after zsh-syntax-highlighting

export CLICOLOR=1

# Zsh syntax highlighting colors (if using zsh-syntax-highlighting)
if [[ -n "${ZSH_HIGHLIGHT_STYLES}" ]]; then
  # Commands and builtins
  ZSH_HIGHLIGHT_STYLES[command]='fg=#a7c080'
  ZSH_HIGHLIGHT_STYLES[builtin]='fg=#a7c080'
  ZSH_HIGHLIGHT_STYLES[alias]='fg=#a7c080'
  ZSH_HIGHLIGHT_STYLES[function]='fg=#a7c080'

  # Keywords
  ZSH_HIGHLIGHT_STYLES[reserved-word]='fg=#e67e80'

  # Strings
  ZSH_HIGHLIGHT_STYLES[single-quoted-argument]='fg=#a7c080'
  ZSH_HIGHLIGHT_STYLES[double-quoted-argument]='fg=#a7c080'
  ZSH_HIGHLIGHT_STYLES[dollar-quoted-argument]='fg=#a7c080'

  # Variables
  ZSH_HIGHLIGHT_STYLES[dollar-double-quoted-argument]='fg=#83c092'
  ZSH_HIGHLIGHT_STYLES[back-double-quoted-argument]='fg=#83c092'
  ZSH_HIGHLIGHT_STYLES[back-dollar-quoted-argument]='fg=#83c092'

  # Options and flags
  ZSH_HIGHLIGHT_STYLES[single-hyphen-option]='fg=#dbbc7f'
  ZSH_HIGHLIGHT_STYLES[double-hyphen-option]='fg=#dbbc7f'

  # Paths
  ZSH_HIGHLIGHT_STYLES[path]='fg=#d3c6aa'
  ZSH_HIGHLIGHT_STYLES[path_pathseparator]='fg=#859289'

  # Comments
  ZSH_HIGHLIGHT_STYLES[comment]='fg=#859289'

  # Errors
  ZSH_HIGHLIGHT_STYLES[unknown-token]='fg=#e67e80'

  # Globbing
  ZSH_HIGHLIGHT_STYLES[globbing]='fg=#d699b6'

  # History expansion
  ZSH_HIGHLIGHT_STYLES[history-expansion]='fg=#e69875'
fi

# Simple Everforest prompt example
# You can customize this further or use with prompt frameworks like Oh My Zsh
PROMPT='%F{#7fbbb3}%n%f@%F{#a7c080}%m%f:%F{#dbbc7f}%~%f%# '
