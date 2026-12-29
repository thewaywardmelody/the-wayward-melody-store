// Global entry (M11). Page-specific behaviour moved to its own bundle:
//   product.ts           gallery, variant picker (single.html, products)
//   bundled-products.ts  bundle buttons (section.html, bundle pages)
//   search.ts, helpful-hat.ts keep their own layouts' bundles.
import initCrests from "../design-kit/js/crest";
import activateCharacterBubbles from "./character-bubble";
import activateDynamicSections from "./dynamic-sections";
import sparkTransition from "../design-kit/js/spark-transition";
import { loadDynamicPromotions } from "./promo-loader";
import { loadSeasonalTheme } from "./seasonal-theme";
import "../design-kit/js/page/chrome";
import activateProductPreviews from "./product-preview";
import applySectionFilter from "./section-filters";
import initSheetMusic from "../design-kit/js/sheet-music";
import initNotes from "../design-kit/js/notes";
import initSky from "../design-kit/js/sky";
import activateHeadingOrnaments from "./heading-ornaments";

activateProductPreviews();
initSheetMusic();
initNotes();
initSky();
activateHeadingOrnaments();
activateCharacterBubbles();
document.querySelectorAll<HTMLElement>("[data-spark-transition]").forEach(sparkTransition);
activateDynamicSections();
loadDynamicPromotions();
loadSeasonalTheme();
applySectionFilter();
if (document.querySelector("[data-crest]")) initCrests();
