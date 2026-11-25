// Product page bundle (M11). The gallery and the variant picker only exist on
// product pages, so they no longer ship in the global entry that every other
// page loads.
import activateProductMedia from "./product-media";
import activateVariantPickers from "./variant-picker";

activateProductMedia();
activateVariantPickers();
