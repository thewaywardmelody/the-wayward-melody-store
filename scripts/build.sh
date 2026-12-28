#!/usr/bin/env bash
# Production V2 build with Hugo's built-in search.
#
#   bash scripts/build.sh
#
# The search index is build output; it is not committed.
set -euo pipefail

SELF="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/$(basename "${BASH_SOURCE[0]}")"
ROOT="$(cd "$(dirname "$SELF")/.." && pwd)"
cd "$ROOT/website"

hugo --gc --minify --cleanDestinationDir "$@"
