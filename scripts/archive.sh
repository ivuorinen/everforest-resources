#!/usr/bin/env bash

# Packs the committed files into the release archives, in the directory given as
# the first argument. The paths stay as they are in the repository, because the
# web demo and the installer refer to files by relative path.

set -euo pipefail

mkdir -p "$1"
OUTPUT_DIR="$(cd "$1" && pwd)"
readonly OUTPUT_DIR
cd "$(dirname "${BASH_SOURCE[0]}")/.."

archive() {
  local name="everforest-$1"
  shift
  git archive --format=tar.gz --prefix="$name/" --output="$OUTPUT_DIR/$name.tar.gz" \
    HEAD "$@" LICENSE THIRD_PARTY.md
}

archive terminals terminals
archive editors editors
archive cli cli
archive web web docs/examples
archive complete terminals editors cli web docs/examples docs/CLI.md \
  docs/INSTALLATION.md install.sh README.md

cd "$OUTPUT_DIR"
sha256sum ./*.tar.gz >checksums.txt
