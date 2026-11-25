#!/usr/bin/env bash
# Production V2 build plus the Pagefind search index.
#
#   bash scripts/build.sh
#
# Pagefind 1.6.0 is the version approved by ADR 0004. The generated
# `website/public/pagefind/` directory is build output and is not committed.
set -euo pipefail

SELF="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/$(basename "${BASH_SOURCE[0]}")"
ROOT="$(cd "$(dirname "$SELF")/.." && pwd)"
cd "$ROOT/website"

hugo --config hugo.toml,hugo.v2.toml --gc --minify --cleanDestinationDir "$@"
bunx pagefind@1.6.0 --site public
