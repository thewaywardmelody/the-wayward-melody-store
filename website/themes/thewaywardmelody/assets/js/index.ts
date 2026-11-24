import loadExternalProducts from "./external-products"
import loadBundledProducts from "./bundled-products"
import activateDynamicSections from "./dynamic-sections";
import applySearchFilters from "./search";
import activateVariantPickers from "./variant-picker";
import { loadLightDarkMode } from "./light-dark-mode";
import { loadDynamicPromotions } from "./promo-loader";

loadLightDarkMode();
loadExternalProducts();
loadBundledProducts();
activateDynamicSections();
applySearchFilters();
activateVariantPickers();
loadDynamicPromotions();