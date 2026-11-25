// Global entry (M11). Page-specific behaviour moved to its own bundle:
//   product.ts           gallery, variant picker (single.html, products)
//   bundled-products.ts  bundle buttons (section.html, bundle pages)
//   styleguide.ts        the development styleguide only
//   search.ts, helpful-hat.ts keep their own layouts' bundles.
import activateCharacterBubbles from "./character-bubble";
import activateDynamicSections from "./dynamic-sections";
import activateSparkTransitions from "./spark-transition";
import { loadDynamicPromotions } from "./promo-loader";
import { loadLightDarkMode } from "./light-dark-mode";
import activateNavigation from "./navigation";
import activateProductPreviews from "./product-preview";
import applySectionFilter from "./section-filters";
import activateStaffBanners from "./staff-banner";

loadLightDarkMode();
activateNavigation();
activateProductPreviews();
activateStaffBanners();
activateCharacterBubbles();
activateSparkTransitions();
activateDynamicSections();
loadDynamicPromotions();
applySectionFilter();
