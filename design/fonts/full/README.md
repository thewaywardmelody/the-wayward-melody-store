# Original (unsubset) font files

Copies of the eight WOFF2 faces the V2 theme used before M11 subsetting. They are
the fallback source if a missing glyph is ever found: restore one file over
`website/themes/thewaywardmelody-v2/static/css/fonts/` and rebuild.

The subset files cover Basic Latin, Latin-1 Supplement, Latin Extended-A,
General Punctuation (U+2010–U+2027), the euro sign and the multiplication and
division signs. That is every character the site uses plus English and Dutch
accented letters.

Subset on 2026-11-25 with `subset-font` 2.9.0 (HarfBuzz WASM). The command and
the exact ranges are recorded in `docs/audit/performance-2026-11-25.md`.
