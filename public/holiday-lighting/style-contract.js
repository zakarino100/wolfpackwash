export const LIGHTING_STYLES_BY_INTEREST = Object.freeze({
  seasonal: Object.freeze(["seasonal-white", "seasonal-rgb"]),
  permanent: Object.freeze(["permanent-rgb", "permanent-white"]),
  both: Object.freeze(["seasonal-white", "seasonal-rgb", "permanent-rgb", "permanent-white"]),
  help: Object.freeze(["seasonal-white", "seasonal-rgb", "permanent-rgb", "permanent-white"]),
});

export function expectedLightingStyles(interest) {
  const styles = LIGHTING_STYLES_BY_INTEREST[interest];
  if (!styles) throw new Error("invalid_lighting_interest");
  return styles;
}
