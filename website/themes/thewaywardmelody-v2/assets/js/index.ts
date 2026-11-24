import activateBundledProducts from "./bundledProducts";
import activateDynamicSections from "./dynamicSections";
import loadExternalProducts from "./externalProducts";
import { loadDynamicPromotions } from "./promoLoader";
import { loadLightDarkMode } from "./lightDarkMode";
import applySectionFilter from "./sectionFilters";
import activateStaffBanners from "./staffBanner";
import { loadStyleguide } from "./styleguide";
import activateVariantPickers from "./variantPicker";

loadLightDarkMode();
loadStyleguide();
activateStaffBanners();
activateDynamicSections();
activateVariantPickers();
activateBundledProducts();
loadExternalProducts();
loadDynamicPromotions();
applySectionFilter();
