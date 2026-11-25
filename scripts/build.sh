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

# The two webhook workers are Cloudflare Pages Functions, not site assets.
# The Pages project is rooted at website/, so Cloudflare compiles website/functions/
# and never serves it; keep the bundles out of public/ where anyone could
# download them. Their code is public in this repository anyway; a secret
# still never goes here.
#
# The configured URLs are not recorded in this repository, and the historical
# names carry a .js suffix. Rather than depend on which shape the dashboards
# use, publish both: Pages turns a directory index into its path, so
#   functions/js/<name>/index.js     -> /js/<name>
#   functions/js/<name>.js/index.js  -> /js/<name>.js
# Both routes run the same bundle.
mkdir -p functions/js
for worker in snipcart-to-merchants-webhook shipping-webhook; do
  source="public/js/$worker.js"
  [ -f "$source" ] || continue
  # An older build wrote a flat file here; it must go before the directory.
  if [ -f "functions/js/$worker.js" ]; then rm -f "functions/js/$worker.js"; fi
  mkdir -p "functions/js/$worker.js" "functions/js/$worker"
  cp "$source" "functions/js/$worker.js/index.js"
  cp "$source" "functions/js/$worker/index.js"
  rm -f "$source"
done

bunx pagefind@1.6.0 --site public
