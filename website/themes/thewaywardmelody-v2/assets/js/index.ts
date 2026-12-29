// Global entry (M11). Page-specific behaviour moved to its own bundle:
//   product.ts           gallery, variant picker (single.html, products)
//   bundled-products.ts  bundle buttons (section.html, bundle pages)
//   search.ts, helpful-hat.ts keep their own layouts' bundles.
import initCrests from "../design-kit/js/crest";
import activateCharacterBubbles from "./character-bubble";
import activateDynamicSections from "./dynamic-sections";
import activateSparkTransitions from "./spark-transition";
import { loadDynamicPromotions } from "./promo-loader";
import { loadSeasonalTheme } from "./seasonal-theme";
import { loadLightDarkMode } from "./light-dark-mode";
import activateNavigation from "./navigation";
import activateProductPreviews from "./product-preview";
import applySectionFilter from "./section-filters";
import activateStaffBanners from "./staff-banner";
import activateHeadingStaff from "./heading-staff";
import activateHeadingOrnaments from "./heading-ornaments";

loadLightDarkMode();
activateNavigation();
activateProductPreviews();
activateStaffBanners();
activateHeadingStaff();
activateHeadingOrnaments();
activateCharacterBubbles();
activateSparkTransitions();
activateDynamicSections();
loadDynamicPromotions();
loadSeasonalTheme();
applySectionFilter();
if (document.querySelector("[data-crest]")) initCrests();
