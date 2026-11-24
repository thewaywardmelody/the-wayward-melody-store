#!/usr/bin/env bash
# Fast, filtered V2 development server.
#
#   bash scripts/dev.sh --home
#   bash scripts/dev.sh /explorers/music/dawn/
#   bash scripts/dev.sh /charm/activity-aid/ /explorers/music/dawn/
#   bash scripts/dev.sh --all
#
# Hugo still loads the whole page graph, so menus, taxonomies and GetPage
# lookups keep working, but it renders only the pages named here. Hugo's normal
# fast render stays on; --disableFastRender is what turned every edit into a
# full build. Use PORT=1414 to change the port.
set -euo pipefail

SELF="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/$(basename "${BASH_SOURCE[0]}")"
ROOT="$(cd "$(dirname "$SELF")/.." && pwd)"
cd "$ROOT/website"

PORT="${PORT:-1314}"
CONFIG_FILE=".dev-segments.toml"
MODE="home"
PATHS=()

for arg in "$@"; do
  case "$arg" in
    --all) MODE="all" ;;
    --home) MODE="home" ;;
    --port=*) PORT="${arg#*=}" ;;
    -h | --help)
      sed -n '2,12p' "$SELF" | sed 's/^# \{0,1\}//'
      exit 0
      ;;
    -*)
      echo "Unknown option: $arg" >&2
      exit 2
      ;;
    *) PATHS+=("$arg") ;;
  esac
done

if [ ${#PATHS[@]} -gt 0 ]; then
  MODE="paths"
fi

cleanup() {
  rm -f "$CONFIG_FILE"
}
trap cleanup EXIT INT TERM

if [ "$MODE" = "all" ]; then
  echo "V2 dev server: full site (fast render on; only changed pages rebuild)."
  echo "http://127.0.0.1:${PORT}/"
  hugo server --config hugo.toml,hugo.v2.toml \
    --renderToMemory --navigateToChanged --buildDrafts \
    --bind 127.0.0.1 --port "$PORT"
  exit 0
fi

{
  echo "[segments]"
  echo "  [segments.dev]"
  if [ "$MODE" = "home" ]; then
    echo "    [[segments.dev.includes]]"
    echo "      kind = 'home'"
  fi
  for raw in "${PATHS[@]}"; do
    p="$raw"
    p="${p#./}"
    p="${p#website/content/}"
    p="${p#content/}"
    p="${p%/index.md}"
    p="${p%/}"
    p="/${p#/}"
    if [ "$p" = "/" ]; then
      echo "    [[segments.dev.includes]]"
      echo "      kind = 'home'"
      continue
    fi
    echo "    [[segments.dev.includes]]"
    echo "      path = '{$p,$p/**}'"
  done
  echo "    [[segments.dev.includes]]"
  echo "      kind = '404'"
} > "$CONFIG_FILE"

echo "V2 dev server: filtered render (fast render on; only changed pages rebuild)."
if [ "$MODE" = "home" ]; then
  echo "Rendering: home"
else
  echo "Rendering: ${PATHS[*]}"
fi
echo "http://127.0.0.1:${PORT}/"
echo "Other pages 404 until named: bash scripts/dev.sh /path/to/page/"
echo "Whole site: bash scripts/dev.sh --all"
hugo server --config "hugo.toml,hugo.v2.toml,$CONFIG_FILE" \
  --renderSegments dev --renderToMemory --navigateToChanged --buildDrafts \
  --bind 127.0.0.1 --port "$PORT"
