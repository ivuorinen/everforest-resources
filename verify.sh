#!/usr/bin/env bash

# Starts the real command line tools with the generated themes, in a container.
# Themes that a tool ignores or rejects look fine to every other check.
#
# ENGINE selects the container engine: docker (default) or podman.

set -euo pipefail

readonly ENGINE="${ENGINE:-docker}"
readonly IMAGE="everforest-verify"
PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
readonly PROJECT_DIR

"$ENGINE" build --tag "$IMAGE" - <<'EOF'
FROM debian:trixie-slim@sha256:faa19aad47c2bab02ff384beff2e98af8a452d6a089015a639b502e123d48979
RUN apt-get update \
  && apt-get install --yes --no-install-recommends \
    atuin bat btm btop eza fd-find fish fzf git git-delta glances htop jq kitty \
    lazygit less lf mc neovim ranger ripgrep starship tig tmux zoxide zsh \
    zsh-syntax-highlighting \
  && rm -rf /var/lib/apt/lists/* \
  && ln -s /usr/bin/batcat /usr/local/bin/bat \
  && ln -s /usr/bin/fdfind /usr/local/bin/fd \
  && useradd --create-home verify
USER verify
ENV LANG=C.UTF-8 COLORTERM=truecolor TERM=xterm-256color SHELL=/bin/bash
WORKDIR /home/verify
EOF

"$ENGINE" run --rm --network none --volume "$PROJECT_DIR:/repo:ro" "$IMAGE" \
  bash /repo/tests/verify-tools.sh
